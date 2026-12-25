import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";
import { Order, ORDER_STATUS } from "../models/Order.js";
import { User, ROLES } from "../models/User.js";
import { ContactMessage } from "../models/ContactMessage.js";
import { Notification } from "../models/Notification.js";
import { NotificationService } from "../services/notification.service.js";
import { config } from "../config/env.js";
import { BRAND } from "../config/brand.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateCryptoToken, hashCryptoToken } from "../utils/tokens.js";
import { uploadCategoryIcon } from "../services/cloudinary.service.js";
import { roundCurrency, getPricingState } from "../utils/money.js";
import { invalidateSearchIndex } from "../utils/searchEngine.js";

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ─── Dashboard ───────────────────────────────────────────────
export const getDashboard = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalRevenue,
    todayRevenue,
    totalOrders,
    todayOrders,
    totalCustomers,
    totalProducts,
    lowStockCount,
    outOfStockCount,
    recentOrders,
    pendingOrders,
    deliveredOrders,
    lowStockProducts,
    recentCustomers,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { status: { $ne: ORDER_STATUS.CANCELLED } } },
      { $group: { _id: null, total: { $sum: "$grandTotal" } } },
    ]),
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: today },
          status: { $ne: ORDER_STATUS.CANCELLED },
        },
      },
      { $group: { _id: null, total: { $sum: "$grandTotal" } } },
    ]),
    Order.countDocuments(),
    Order.countDocuments({ createdAt: { $gte: today } }),
    User.countDocuments({ role: ROLES.CUSTOMER }),
    Product.countDocuments({ isDeleted: false }),
    Product.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: null, count: { $sum: { $cond: [{ $and: [{ $gt: ["$stock", 0] }, { $lte: ["$stock", "$lowStockThreshold"] }] }, 1, 0] } } } },
    ]),
    Product.countDocuments({ isDeleted: false, stock: 0 }),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("user", "name email"),
    Order.countDocuments({ status: ORDER_STATUS.PENDING }),
    Order.countDocuments({ status: ORDER_STATUS.DELIVERED }),
    Product.find({
      isDeleted: false,
      $expr: {
        $and: [
          { $gt: ["$stock", 0] },
          { $lte: ["$stock", "$lowStockThreshold"] },
        ],
      },
    })
      .limit(5)
      .populate("category", "name"),
    User.find({ role: ROLES.CUSTOMER })
      .select("name createdAt")
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        totalRevenue: roundCurrency(totalRevenue[0]?.total || 0),
        todayRevenue: roundCurrency(todayRevenue[0]?.total || 0),
        totalOrders,
        todayOrders,
        totalCustomers,
        totalProducts,
        lowStockCount: lowStockCount[0]?.count || 0,
        outOfStockCount,
        pendingOrders,
        deliveredOrders,
      },
      recentOrders,
      lowStockProducts,
      recentCustomers,
    },
  });
});

// ─── Product CRUD ────────────────────────────────────────────
export const getAdminProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, q, category, lowStock, outOfStock } = req.query;
  const query = { isDeleted: false };
  if (q) query.name = { $regex: escapeRegex(q), $options: "i" };
  if (category) query.category = category;
  
  // Use $expr for field-to-field comparison (MongoDB 3.6+)
  if (lowStock === "true") {
    query.$expr = { 
      $and: [
        { $gt: ["$stock", 0] },
        { $lte: ["$stock", "$lowStockThreshold"] }
      ]
    };
  }
  if (outOfStock === "true") query.stock = 0;

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit)),
    Product.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: {
      products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body };

  // -------------------------
  // Category compatibility
  // -------------------------

  // -------------------------
  // Category compatibility
  // -------------------------

  if (typeof data.category === "string") {
    let category;

    // If frontend sends Mongo ObjectId
    if (/^[0-9a-fA-F]{24}$/.test(data.category)) {
      category = await Category.findById(data.category);
    } else {
      // Backward compatibility with old frontend
      category = await Category.findOne({
        name: data.category,
      });
    }

    if (!category) {
      throw new AppError("Category not found", 404);
    }

    data.category = category._id;
  }

  // -------------------------
  // Defaults
  // -------------------------

  data.weight ||= "1 unit";

  data.images ||= ["https://placehold.co/600x600?text=Product"];

  data.tags ||= [];

  data.lowStockThreshold ||= 10;

  data.isFeatured ||= false;

  if (data.mrp !== undefined) {
    data.mrp = roundCurrency(data.mrp);
  }
  if (data.sellingPrice !== undefined) {
    data.sellingPrice = roundCurrency(data.sellingPrice);
  }

  const pricing = getPricingState(data.mrp, data.sellingPrice);
  data.discount = data.discount ?? pricing.discountPercent;

  if (!data.sku) {
    data.sku = "SKU-" + Date.now().toString().slice(-6);
  }

  const product = await Product.create(data);
  invalidateSearchIndex();

  res.status(201).json({
    success: true,
    data: { product },
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (data.mrp !== undefined || data.sellingPrice !== undefined) {
    if (data.mrp !== undefined) data.mrp = roundCurrency(data.mrp);
    if (data.sellingPrice !== undefined) data.sellingPrice = roundCurrency(data.sellingPrice);
    if (data.discount === undefined) {
      const existing = await Product.findById(req.params.id);
      if (existing) {
        const mrp = data.mrp !== undefined ? data.mrp : existing.mrp;
        const sp = data.sellingPrice !== undefined ? data.sellingPrice : existing.sellingPrice;
        data.discount = getPricingState(mrp, sp).discountPercent;
      }
    }
  }
  const product = await Product.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });
  if (!product) {
    throw new AppError("Product not found", 404);
  }
  invalidateSearchIndex();
  res.json({ success: true, data: { product } });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { isDeleted: true, isActive: false },
    { new: true },
  );
  if (!product) {
    throw new AppError("Product not found", 404);
  }
  invalidateSearchIndex();
  res.json({ success: true, message: "Product deleted successfully" });
});

// ─── Category CRUD ───────────────────────────────────────────
export const getAdminCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ sortOrder: 1, order: 1, name: 1 });
  res.json({ success: true, data: { categories } });
});

export const createCategory = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (data.sortOrder && !data.order) data.order = data.sortOrder;
  if (data.order && !data.sortOrder) data.sortOrder = data.order;
  if (data.isGlobal === undefined) data.isGlobal = true;

  if (data.iconUrl && (data.iconUrl.startsWith('data:') || data.iconUrl.startsWith('blob:'))) {
    const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    data.iconUrl = await uploadCategoryIcon(data.iconUrl, slug);
  }

  const category = await Category.create(data);
  invalidateSearchIndex();
  res.status(201).json({ success: true, data: { category } });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (data.sortOrder !== undefined && data.order === undefined) data.order = data.sortOrder;
  if (data.order !== undefined && data.sortOrder === undefined) data.sortOrder = data.order;

  const existing = await Category.findById(req.params.id);
  if (!existing) {
    throw new AppError("Category not found", 404);
  }

  if (data.iconUrl && (data.iconUrl.startsWith('data:') || data.iconUrl.startsWith('blob:'))) {
    data.iconUrl = await uploadCategoryIcon(data.iconUrl, existing.slug);
  }

  const category = await Category.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });

  invalidateSearchIndex();
  res.json({ success: true, data: { category } });
});

export const toggleCategoryStatus = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError("Category not found", 404);
  }

  category.isActive = !category.isActive;
  await category.save();
  invalidateSearchIndex();

  res.json({
    success: true,
    data: { category },
    message: `Category ${category.isActive ? 'reactivated' : 'deactivated'} successfully`,
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true },
  );
  if (!category) {
    throw new AppError("Category not found", 404);
  }
  invalidateSearchIndex();
  res.json({ success: true, message: "Category deactivated successfully" });
});

// ─── Orders ──────────────────────────────────────────────────
export const getAdminOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, q } = req.query;
  const query = {};
  if (status) query.status = status;
  if (q) {
    const safeQuery = escapeRegex(q);
    query.$or = [
      { orderNumber: { $regex: safeQuery, $options: "i" } },
      { "shippingAddress.ownerName": { $regex: safeQuery, $options: "i" } },
      { "shippingAddress.businessName": { $regex: safeQuery, $options: "i" } },
    ];
  }

  const [orders, total, counts] = await Promise.all([
    Order.find(query)
      .populate("user", "name email phone")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit)),
    Order.countDocuments(query),
    Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
  ]);

  const statusCounts = Object.fromEntries(counts.map((c) => [c._id, c.count]));

  res.json({
    success: true,
    data: {
      orders,
      statusCounts,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

export const getAdminOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email phone",
  );
  if (!order) {
    throw new AppError("Order not found", 404);
  }
  res.json({ success: true, data: { order } });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const updateFields = { status };
  if (status === ORDER_STATUS.DELIVERED) {
    updateFields.deliveredAt = new Date();
  }
  if (status === ORDER_STATUS.CANCELLED) {
    updateFields.cancelledAt = new Date();
    updateFields.cancelReason = note;
  }

  const previousOrder = await Order.findOneAndUpdate(
    {
      _id: req.params.id,
      $or: [
        { status: { $nin: [ORDER_STATUS.CANCELLED, ORDER_STATUS.DELIVERED] } },
        { status },
      ],
    },
    {
      $set: updateFields,
      $push: { statusHistory: { status, note, updatedBy: req.user._id } },
    },
    { new: false },
  );

  if (!previousOrder) {
    const exists = await Order.exists({ _id: req.params.id });
    if (!exists) {
      throw new AppError("Order not found", 404);
    }
    throw new AppError("A completed or cancelled order cannot be changed", 400);
  }

  const isNewCancellation =
    status === ORDER_STATUS.CANCELLED &&
    previousOrder.status !== ORDER_STATUS.CANCELLED;

  if (isNewCancellation) {
    await Promise.all(
      previousOrder.items.map((item) =>
        Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } }),
      ),
    );
  }

  const order = await Order.findById(req.params.id);

  const user = await User.findById(order.user);
  const nextStepMap = {
    pending: 'Your order is pending confirmation.',
    confirmed: 'We are preparing your order for shipment.',
    preparing: 'Your order is being packed and will be ready soon.',
    ready_for_delivery: 'Your order is ready for delivery. Our partner will reach you soon.',
    delivered: 'Your order has been delivered. Thank you for shopping with us!',
    cancelled: 'Your order has been cancelled. If you have any questions, please contact us.',
  }
  const nextStep = nextStepMap[status] || 'We will notify you of further updates.'
  await NotificationService.send({
    type: "order_status_update",
    recipient: order.user,
    recipientEmail: user?.email,
    recipientPhone: user?.phone,
    relatedOrder: order._id,
    channels: { email: {}, whatsapp: {} },
    subject: `Order Update — #${order.orderNumber}`,
    content: `Your order #${order.orderNumber} is now ${status}.`,
    payload: {
      name: user?.name,
      orderNumber: order.orderNumber,
      status,
      emailType: 'order_status_update',
      templateName: 'order_updates',
      body: `📦 ${BRAND.name}\nOrder ${order.orderNumber}\nStatus\n${status.toUpperCase()}\n${nextStep}\nThank you.`,
    },
  });

  // Send an admin notification for the status change, routed to the
  // configured admin recipients.
  const admin = await User.findOne({ role: ROLES.ADMIN, isActive: true });
  if (admin) {
    const adminEmail = config.notification?.adminEmail || admin.email;
    const adminPhone = config.notification?.adminPhone || admin.phone;
    await NotificationService.send({
      type: "order_status_update",
      recipient: admin._id,
      recipientEmail: adminEmail,
      recipientPhone: adminPhone,
      relatedOrder: order._id,
      channels: { email: {}, whatsapp: {} },
      subject: `Order ${order.orderNumber} — ${status}`,
      content: `Order #${order.orderNumber} is now ${status}.`,
      payload: {
        name: user?.name,
        orderNumber: order.orderNumber,
        status,
        emailType: "order_status_update",
        templateName: "order_updates",
        body: `📦 Order ${order.orderNumber}\\nStatus\\n${status.toUpperCase()}\\nCustomer\\n${user?.name || ""}\\n${order.shippingAddress?.phone || ""}`,
      },
    });
  }


  res.json({ success: true, message: "Order status updated", data: { order } });
});

// ─── Customers ───────────────────────────────────────────────
export const getCustomers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, q } = req.query;
  const query = { role: ROLES.CUSTOMER };
  if (q) {
    const safeQuery = escapeRegex(q);
    query.$or = [
      { name: { $regex: safeQuery, $options: "i" } },
      { email: { $regex: safeQuery, $options: "i" } },
      { phone: { $regex: safeQuery, $options: "i" } },
    ];
  }

  const [customers, total] = await Promise.all([
    User.find(query)
      .select("-password -refreshToken")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit)),
    User.countDocuments(query),
  ]);

  const customerIds = customers.map((c) => c._id);
  const orderStats = customerIds.length
    ? await Order.aggregate([
        { $match: { user: { $in: customerIds } } },
        {
          $group: {
            _id: "$user",
            ordersCount: { $sum: 1 },
            totalSpent: {
              $sum: {
                $cond: [
                  { $ne: ["$status", ORDER_STATUS.CANCELLED] },
                  { $ifNull: ["$grandTotal", 0] },
                  0,
                ],
              },
            },
          },
        },
      ])
    : [];

  const statsMap = new Map(orderStats.map((s) => [s._id.toString(), s]));
  const customersWithStats = customers.map((customer) => {
    const stats = statsMap.get(customer._id.toString());
    return {
      ...customer.toObject(),
      ordersCount: stats?.ordersCount || 0,
      totalSpent: Math.round((stats?.totalSpent || 0) * 100) / 100,
    };
  });

  res.json({
    success: true,
    data: {
      customers: customersWithStats,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

export const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id).select(
    "-password -refreshToken",
  );
  if (!customer || customer.role !== ROLES.CUSTOMER) {
    throw new AppError("Customer not found", 404);
  }

  const orders = await Order.find({ user: customer._id }).sort({
    createdAt: -1,
  });

  const totalSpent = orders
    .filter((o) => o.status !== ORDER_STATUS.CANCELLED)
    .reduce((sum, o) => sum + (o.grandTotal || 0), 0);

  res.json({
    success: true,
    data: {
      customer,
      orders,
      summary: {
        totalOrders: orders.length,
        totalSpent: roundCurrency(totalSpent),
      },
    },
  });
});
export const toggleCustomerStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  user.isActive = !user.isActive;
  await user.save();
  res.json({
    success: true,
    message: `Customer ${user.isActive ? "activated" : "deactivated"}`,
    data: { user: user.toPublicJSON() },
  });
});

export const resetCustomerPassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  const token = generateCryptoToken();
  user.passwordResetToken = hashCryptoToken(token);
  user.passwordResetExpires = Date.now() + 24 * 60 * 60 * 1000;
  await user.save();

  const clientBaseUrl = (config.clientUrl || "http://localhost:5173").split(",")[0].trim();
  const resetUrl = `${clientBaseUrl}/reset-password?token=${token}`;

  await NotificationService.send({
    type: "password_reset",
    recipient: user._id,
    recipientEmail: user.email,
    recipientPhone: user.phone,
    channels: { email: {}, whatsapp: {} },
    subject: "Password reset requested by admin",
    content: `Your ${BRAND.name} password reset link is: ${resetUrl}. It expires in 24 hours.`,
    payload: {
      name: user.name,
      resetUrl,
      expiryMinutes: 24 * 60,
    },
  });

  res.json({
    success: true,
    message: "Password reset link sent to customer email",
  });
});

// ─── Reports ─────────────────────────────────────────────────
export const getSalesReport = asyncHandler(async (req, res) => {
  const { from, to } = req.query;
  const start = from
    ? new Date(from)
    : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const end = to ? new Date(to) : new Date();

  const [dailySales, topProducts, categorySales] = await Promise.all([
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          status: { $ne: ORDER_STATUS.CANCELLED },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          total: { $sum: "$grandTotal" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          status: { $ne: ORDER_STATUS.CANCELLED },
        },
      },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.name",
          total: {
            $sum: { $multiply: ["$items.sellingPrice", "$items.quantity"] },
          },
          quantity: { $sum: "$items.quantity" },
        },
      },
      { $sort: { total: -1 } },
      { $limit: 10 },
    ]),
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          status: { $ne: ORDER_STATUS.CANCELLED },
        },
      },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.brand",
          total: {
            $sum: { $multiply: ["$items.sellingPrice", "$items.quantity"] },
          },
        },
      },
      { $sort: { total: -1 } },
    ]),
  ]);

  const formattedDailySales = dailySales.map((d) => ({
    ...d,
    total: roundCurrency(d.total),
  }));
  const formattedTopProducts = topProducts.map((p) => ({
    ...p,
    total: roundCurrency(p.total),
  }));
  const formattedCategorySales = categorySales.map((c) => ({
    ...c,
    total: roundCurrency(c.total),
  }));

  res.json({
    success: true,
    data: {
      dailySales: formattedDailySales,
      topProducts: formattedTopProducts,
      categorySales: formattedCategorySales,
    },
  });
});

// ─── Inventory ───────────────────────────────────────────────
export const getInventoryAlerts = asyncHandler(async (req, res) => {
  const [lowStock, outOfStock] = await Promise.all([
    Product.find({
      isDeleted: false,
      $expr: {
        $and: [
          { $gt: ["$stock", 0] },
          { $lte: ["$stock", "$lowStockThreshold"] }
        ]
      }
    }).populate("category", "name"),
    Product.find({ isDeleted: false, stock: 0 }).populate("category", "name"),
  ]);
  res.json({ success: true, data: { lowStock, outOfStock } });
});

// ─── Notifications ───────────────────────────────────────────
export const getNotificationLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, type, status } = req.query;
  const result = await NotificationService.getLogs({
    page: Number(page),
    limit: Number(limit),
    type,
    status,
  });
  res.json({ success: true, data: result });
});
export const getUnreadNotificationsCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({ read: false });
  res.json({ success: true, data: { unread: count } });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { read: false },
    { $set: { read: true, readAt: new Date() } },
  );
  res.json({ success: true, data: { updated: result.modifiedCount } });
});

// ─── Contact Messages ────────────────────────────────────────
export const getContactMessages = asyncHandler(async (req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 });
  res.json({ success: true, data: { messages } });
});

export const resolveContactMessage = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { isResolved: true, resolvedAt: new Date() },
    { new: true },
  );
  if (!message) {
    throw new AppError("Message not found", 404);
  }
  res.json({ success: true, data: { message } });
});

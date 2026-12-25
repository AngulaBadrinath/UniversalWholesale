import { Order, ORDER_STATUS } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { User, ROLES } from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { NotificationService } from '../services/notification.service.js'
import { getAppSettings } from '../services/setting.service.js'
import { config } from '../config/env.js'
import { BRAND } from '../config/brand.js'
import { toE164 } from '../utils/phone.js'
import { cleanUsZip } from '../utils/zip.js'
import { roundCurrency, formatCurrency, getPricingState } from '../utils/money.js'
import { uploadDeliveryReferenceImage, deleteDeliveryReferenceImage } from '../services/cloudinary.service.js'
import { validateDeliveryImage } from '../validators/order.validator.js'

function generateOrderNumber() {
  const date = new Date()
  const ymd = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
  const random = Math.floor(1000 + Math.random() * 9000)
  return `UW-${ymd}-${random}`
}

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, location, notes, deliveryImage } = req.body

  if (deliveryImage) {
    const imgValidation = validateDeliveryImage(deliveryImage)
    if (!imgValidation.valid) {
      throw new AppError(imgValidation.error || 'Please upload a valid JPG, PNG, or WEBP image under 5 MB.', 400)
    }
  }

  const canonicalShippingAddress = {
    ...shippingAddress,
    phone: toE164(shippingAddress.phone),
    pincode: cleanUsZip(shippingAddress.pincode),
  }

  // Load pricing from the database (single source of truth).
  const settings = await getAppSettings()
  const deliveryFee = roundCurrency(settings.deliveryFee || 0)
  const freeDeliveryThreshold = roundCurrency(settings.freeDeliveryThreshold || 0)
  const taxRate = 0

  // Validate products and calculate totals
  const productIds = items.map((i) => i.product)
  const products = await Product.find({ _id: { $in: productIds }, isActive: true, isDeleted: false }).populate('category')

  if (products.length !== items.length) {
    throw new AppError('One or more products are unavailable', 400)
  }

  const orderItems = []
  let subtotal = 0
  let discountAmount = 0

  for (const item of items) {
    const product = products.find((p) => p._id.toString() === item.product)
    if (!product) {
      throw new AppError(`Product not found: ${item.product}`, 400)
    }
    if (product.stock < item.quantity) {
      throw new AppError(`Insufficient stock for ${product.name}. Only ${product.stock} left.`, 400)
    }

    const pricing = getPricingState(product.mrp, product.sellingPrice)
    const itemTotal = roundCurrency(product.sellingPrice * item.quantity)
    const itemSavings = pricing.isDiscount ? roundCurrency(pricing.savings * item.quantity) : 0
    const itemDiscount = pricing.discountPercent

    subtotal = roundCurrency(subtotal + itemTotal)
    discountAmount = roundCurrency(discountAmount + itemSavings)

    const productImg =
      (Array.isArray(product.images) && product.images[0]) || product.image || ''
    const categoryName =
      product.category?.name || (typeof product.category === 'string' ? product.category : '') || ''

    orderItems.push({
      product: product._id,
      productId: product._id.toString(),
      name: product.name,
      image: productImg,
      imageUrl: productImg,
      thumbnailUrl: productImg,
      brand: product.brand || '',
      category: categoryName,
      weight: product.weight || '',
      packSize: product.weight || '',
      unit: product.weight || '',
      sku: product.sku || '',
      quantity: item.quantity,
      orderedQuantity: item.quantity,
      mrp: roundCurrency(product.mrp),
      sellingPrice: roundCurrency(product.sellingPrice),
      price: roundCurrency(product.sellingPrice),
      discount: itemDiscount,
      discountPercentage: itemDiscount,
      subtotal: itemTotal,
      productStatusAtPurchase: product.isActive ? 'active' : 'inactive',
    })
  }

  // Calculate charges from database settings
  const deliveryCharges = subtotal >= freeDeliveryThreshold ? 0 : deliveryFee
  const tax = 0
  const grandTotal = roundCurrency(subtotal + deliveryCharges)

  const orderNumber = generateOrderNumber()

  // Optional Cloudinary delivery reference image upload
  let deliveryImageUrl = null
  let deliveryImagePublicId = null
  if (deliveryImage) {
    try {
      const uploadResult = await uploadDeliveryReferenceImage(deliveryImage, orderNumber)
      deliveryImageUrl = uploadResult.secure_url
      deliveryImagePublicId = uploadResult.public_id
    } catch (uploadErr) {
      console.error('[ORDER] Cloudinary delivery reference upload error:', uploadErr.message)
      throw new AppError("We couldn't upload the reference image. Please try again.", 500)
    }
  }

  const reservedItems = []
  let order
  try {
    for (const item of orderItems) {
      const reservedProduct = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity }, isActive: true, isDeleted: false },
        { $inc: { stock: -item.quantity } },
        { new: true },
      )
      if (!reservedProduct) {
        throw new AppError(`Insufficient stock for ${item.name}.`, 400)
      }
      reservedItems.push(item)
    }

    order = await Order.create({
      orderNumber,
      user: req.user._id,
      items: orderItems,
      subtotal,
      discountAmount,
      deliveryCharges,
      tax,
      grandTotal,
      shippingAddress: canonicalShippingAddress,
      location: location || {},
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      status: ORDER_STATUS.PENDING,
      statusHistory: [{ status: ORDER_STATUS.PENDING, note: 'Order placed' }],
      notes,
      deliveryImageUrl,
      deliveryImagePublicId,
    })
  } catch (error) {
    await Promise.all(
      reservedItems.map((item) => Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })),
    )
    if (deliveryImagePublicId) {
      await deleteDeliveryReferenceImage(deliveryImagePublicId)
    }
    throw error
  }

  // Send notifications
  const itemsSummary = orderItems.map(i => `${i.name} x${i.quantity}`).join(', ')
  const formattedGrandTotal = formatCurrency(grandTotal)
  await NotificationService.send({
    type: 'order_placed',
    recipient: req.user._id,
    recipientEmail: req.user.email,
    recipientPhone: canonicalShippingAddress.phone || req.user.phone,
    relatedOrder: order._id,
    channels: { email: {}, whatsapp: {} },
    subject: `Order Confirmed — #${order.orderNumber}`,
    content: `Your order #${order.orderNumber} has been placed. Total: ${formattedGrandTotal}`,
    payload: {
      name: req.user.name,
      orderNumber: order.orderNumber,
      amount: formattedGrandTotal,
      items: itemsSummary,
      status: 'Pending',
      emailType: 'order_placed',
      templateName: 'order_updates',
      body: `🛒 ${BRAND.name}\nHello ${req.user.name}\nThank you for your order.\nOrder Number\n${order.orderNumber}\nAmount\n${formattedGrandTotal}\nStatus\nConfirmed\nWe'll notify you about every update.\nThank you.\n${BRAND.name}`,
    },
  })
  const admin = await User.findOne({ role: ROLES.ADMIN, isActive: true })
  if (admin) {
    const adminEmail = config.notification?.adminEmail || admin.email
    const adminPhone = config.notification?.adminPhone || admin.phone
    await NotificationService.send({
      type: 'new_order',
      recipient: admin._id,
      recipientEmail: adminEmail,
      recipientPhone: adminPhone,
      relatedOrder: order._id,
      channels: { email: {}, whatsapp: {} },
      subject: `New Order — #${order.orderNumber}`,
      content: `A new order #${order.orderNumber} was placed for ${formattedGrandTotal}.`,
      payload: { orderNumber: order.orderNumber, amount: formattedGrandTotal },
    })
  }
  res.status(201).json({ success: true, data: { order } })
})

export const getMyOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query
  const query = { user: req.user._id }
  if (status) query.status = status

  const [orders, total] = await Promise.all([
    Order.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit)),
    Order.countDocuments(query),
  ])

  res.json({
    success: true,
    data: { orders, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } },
  })
})

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id })
    .populate('user', 'name email phone')
  if (!order) {
    throw new AppError('Order not found', 404)
  }
  res.json({ success: true, data: { order } })
})

export const cancelOrder = asyncHandler(async (req, res) => {
  const { reason } = req.body
  const order = await Order.findOneAndUpdate(
    {
      _id: req.params.id,
      user: req.user._id,
      status: { $in: [ORDER_STATUS.PENDING, ORDER_STATUS.CONFIRMED] },
    },
    {
      $set: {
        status: ORDER_STATUS.CANCELLED,
        cancelledAt: new Date(),
        cancelReason: reason,
      },
      $push: {
        statusHistory: { status: ORDER_STATUS.CANCELLED, note: reason },
      },
    },
    { new: true },
  )

  if (!order) {
    const existing = await Order.findOne({ _id: req.params.id, user: req.user._id })
    if (!existing) {
      throw new AppError('Order not found', 404)
    }
    throw new AppError('Order cannot be cancelled at this stage', 400)
  }

  // Restore stock
  await Promise.all(
    order.items.map((item) => Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })),
  )

  await NotificationService.send({
    type: 'order_cancelled',
    recipient: req.user._id,
    recipientEmail: req.user.email,
    recipientPhone: req.user.phone,
    relatedOrder: order._id,
    channels: { email: {} },
    subject: `Order Cancelled — #${order.orderNumber}`,
    content: `Your order #${order.orderNumber} has been cancelled.`,
    payload: { name: req.user.name, orderNumber: order.orderNumber },
  })

  res.json({ success: true, message: 'Order cancelled successfully', data: { order } })
})

export const trackOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id })
  if (!order) {
    throw new AppError('Order not found', 404)
  }
  res.json({ success: true, data: { status: order.status, statusHistory: order.statusHistory } })
})

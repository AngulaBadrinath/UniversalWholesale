import { Router } from "express";
import {
  getDashboard,
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  toggleCategoryStatus,
  getAdminOrders,
  getAdminOrderById,
  updateOrderStatus,
  getCustomers,
  getCustomerById,
  toggleCustomerStatus,
  resetCustomerPassword,
  getSalesReport,
  getInventoryAlerts,
  getNotificationLogs,
  getUnreadNotificationsCount,
  markAllNotificationsRead,
  getContactMessages,
  resolveContactMessage,
} from "../controllers/admin.controller.js";
import { updateSettings } from "../controllers/setting.controller.js";
import { protect, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  createProductSchema,
  updateProductSchema,
  categorySchema,
} from "../validators/product.validator.js";
import { updateOrderStatusSchema } from "../validators/order.validator.js";
import { ROLES } from "../models/User.js";

const router = Router();

// Every admin endpoint requires a valid admin JWT
router.use(protect, authorize(ROLES.ADMIN));
// Dashboard
router.get("/dashboard", getDashboard);

// Products
router.get("/products", getAdminProducts);
router.post("/products", validate(createProductSchema), createProduct);
router.put("/products/:id", validate(updateProductSchema), updateProduct);
router.delete("/products/:id", deleteProduct);

// Categories
router.get("/categories", getAdminCategories);
router.post("/categories", validate(categorySchema), createCategory);
router.put(
  "/categories/:id",
  validate(categorySchema.partial()),
  updateCategory,
);
router.put("/categories/:id/toggle", toggleCategoryStatus);
router.delete("/categories/:id", deleteCategory);

// Orders
router.get("/orders", getAdminOrders);
router.get("/orders/:id", getAdminOrderById);
router.put(
  "/orders/:id/status",
  validate(updateOrderStatusSchema),
  updateOrderStatus,
);

// Customers
router.get("/customers", getCustomers);
router.put("/customers/:id/toggle", toggleCustomerStatus);
router.post("/customers/:id/reset-password", resetCustomerPassword);
router.get("/customers/:id", getCustomerById);

// Reports & Inventory
router.get("/reports/sales", getSalesReport);
router.get("/inventory/alerts", getInventoryAlerts);

// Notifications
router.get("/notifications", getNotificationLogs);
router.get("/notifications/unread-count", getUnreadNotificationsCount);
router.put("/notifications/mark-all-read", markAllNotificationsRead);

// Settings (admin-controlled, single source of truth)
router.put("/settings", updateSettings);

// Contact Messages
router.get("/contact-messages", getContactMessages);
router.put("/contact-messages/:id/resolve", resolveContactMessage);

export const adminRoutes = router;

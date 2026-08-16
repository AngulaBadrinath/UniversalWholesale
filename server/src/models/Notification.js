import mongoose from 'mongoose'

export const NOTIFICATION_TYPES = Object.freeze({
  WELCOME: 'welcome',
  REGISTRATION: 'registration',
  ORDER_PLACED: 'order_placed',
  PAYMENT_SUCCESS: 'payment_success',
  PAYMENT_FAILED: 'payment_failed',
  ORDER_ACCEPTED: 'order_accepted',
  ORDER_PACKED: 'order_packed',
  ORDER_OUT_FOR_DELIVERY: 'order_out_for_delivery',
  ORDER_DELIVERED: 'order_delivered',
  ORDER_CANCELLED: 'order_cancelled',
  ORDER_STATUS_UPDATE: 'order_status_update',
  LOW_STOCK: 'low_stock',
  OUT_OF_STOCK: 'out_of_stock',
  NEW_ORDER: 'new_order',
  NEW_REGISTRATION: 'new_registration',
  DAILY_SALES_SUMMARY: 'daily_sales_summary',
  CONTACT_FORM: 'contact_form',
  PASSWORD_RESET: 'password_reset',
})

export const NOTIFICATION_CHANNELS = Object.freeze({
  EMAIL: 'email',
  WHATSAPP: 'whatsapp',
})

export const NOTIFICATION_STATUS = Object.freeze({
  PENDING: 'pending',
  SENT: 'sent',
  FAILED: 'failed',
})

const emailDeliverySchema = new mongoose.Schema(
  {
    to: { type: String, required: true },
    subject: { type: String, required: true },
    messageId: String,
  },
  { _id: false },
)

const whatsappDeliverySchema = new mongoose.Schema(
  {
    to: { type: String, required: true },
    templateName: String,
    messageId: String,
  },
  { _id: false },
)

const deliveryAttemptSchema = new mongoose.Schema(
  {
    channel: { type: String, enum: Object.values(NOTIFICATION_CHANNELS), required: true },
    status: { type: String, enum: Object.values(NOTIFICATION_STATUS), required: true },
    error: String,
    attemptedAt: { type: Date, default: Date.now },
  },
  { _id: false },
)

const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: Object.values(NOTIFICATION_TYPES),
      required: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    recipientEmail: String,
    recipientPhone: String,
    subject: String,
    content: String,
    channels: {
      email: emailDeliverySchema,
      whatsapp: whatsappDeliverySchema,
    },
    attempts: {
      type: [deliveryAttemptSchema],
      default: [],
    },
    maxAttempts: {
      type: Number,
      default: 3,
      min: [1, 'Max attempts must be at least 1'],
      max: [10, 'Max attempts cannot exceed 10'],
    },
    status: {
      type: String,
      enum: ['delivered', 'failed', 'partially_delivered'],
      default: 'failed',
    },
    read: {
      type: Boolean,
      default: false,
    },
    readAt: Date,
    relatedOrder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
    },
    metadata: {
      type: Map,
      of: String,
    },
  },
  { timestamps: true },
)

notificationSchema.index({ status: 1, createdAt: -1 })
notificationSchema.index({ recipient: 1, createdAt: -1 })
notificationSchema.index({ type: 1, createdAt: -1 })

export const Notification = mongoose.model('Notification', notificationSchema)
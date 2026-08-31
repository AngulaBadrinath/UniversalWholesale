import mongoose from 'mongoose'

export const ORDER_STATUS = Object.freeze({
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PREPARING: 'preparing',
  READY_FOR_DELIVERY: 'ready_for_delivery',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
})

export const PAYMENT_METHODS = Object.freeze({
  COD: 'cod',
})

export const ORDER_STATUS_HISTORY = {
  [ORDER_STATUS.CONFIRMED]: 'Order confirmed',
  [ORDER_STATUS.PREPARING]: 'Order being prepared',
  [ORDER_STATUS.READY_FOR_DELIVERY]: 'Ready for delivery',
  [ORDER_STATUS.DELIVERED]: 'Delivered',
  [ORDER_STATUS.CANCELLED]: 'Order cancelled',
}

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: false,
    },
    productId: { type: String },
    name: { type: String, required: true },
    image: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    thumbnailUrl: { type: String, default: '' },
    brand: { type: String, default: '' },
    category: { type: String, default: '' },
    weight: { type: String, default: '' },
    packSize: { type: String, default: '' },
    unit: { type: String, default: '' },
    sku: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    orderedQuantity: { type: Number },
    mrp: { type: Number, required: true },
    sellingPrice: { type: Number, required: true },
    price: { type: Number },
    discount: { type: Number, default: 0 },
    discountPercentage: { type: Number, default: 0 },
    subtotal: { type: Number },
    productStatusAtPurchase: { type: String, default: 'active' },
  },
  { _id: false },
)

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
)

const locationSchema = new mongoose.Schema(
  {
    latitude: { type: Number },
    longitude: { type: Number },
    address: { type: String, default: '' },
  },
  { _id: false },
)

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [orderItemSchema],
    subtotal: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    deliveryCharges: { type: Number, default: 0, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    shippingAddress: {
      businessName: { type: String, required: true },
      ownerName: { type: String, required: true },
      phone: { type: String, required: true },
      email: { type: String, default: '' },
      line1: { type: String, required: true },
      line2: String,
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      deliveryNotes: { type: String, default: '' },
      currentLocation: {
        type: String,
        default: '',
      },
    },
    location: locationSchema,
    paymentMethod: {
      type: String,
      enum: Object.values(PAYMENT_METHODS),
      default: PAYMENT_METHODS.COD,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    status: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.PENDING,
    },
    statusHistory: [statusHistorySchema],
    estimatedDelivery: {
      type: Date,
    },
    deliveredAt: Date,
    cancelledAt: Date,
    cancelReason: String,
    notes: String,
    deliveryImageUrl: {
      type: String,
      default: null,
    },
    deliveryImagePublicId: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
)

orderSchema.index({ user: 1, createdAt: -1 })
orderSchema.index({ status: 1, createdAt: -1 })

export const Order = mongoose.model('Order', orderSchema)
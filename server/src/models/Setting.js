import mongoose from 'mongoose'
import { BRAND } from '../config/brand.js'

const settingSchema = new mongoose.Schema(
  {
    storeName: { type: String, default: BRAND.name },
    storeEmail: { type: String, default: 'contact@universalwholesale.com' },
    storePhone: { type: String, default: '+1 (555) 012-3456' },
    storeAddress: { type: String, default: '123 Market Street, New York, NY 10001' },
    storeTimings: { type: String, default: 'Mon-Sat: 8:00 AM - 8:00 PM' },
    currency: { type: String, default: 'USD' },
    currencySymbol: { type: String, default: '$' },
    deliveryFee: { type: Number, default: 29 },
    freeDeliveryThreshold: { type: Number, default: 499 },
    minimumOrder: { type: Number, default: 0 },
    taxRate: { type: Number, default: 0 },
    taxName: { type: String, default: '' },
    enableEmailNotifications: { type: Boolean, default: true },
    enableSmsNotifications: { type: Boolean, default: false },
    enableOrderNotifications: { type: Boolean, default: true },
    enableStockAlerts: { type: Boolean, default: true },
  },
  { timestamps: true },
)

export const Setting = mongoose.model('Setting', settingSchema)
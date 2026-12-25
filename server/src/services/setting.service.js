import { Setting } from '../models/Setting.js'
import { BRAND } from '../config/brand.js'

export const DEFAULT_SETTINGS = {
  storeName: BRAND.name,
  storeEmail: 'contact@universalwholesale.com',
  storePhone: '+1 (555) 012-3456',
  storeAddress: '123 Market Street, New York, NY 10001',
  storeTimings: 'Mon-Sat: 8:00 AM - 8:00 PM',
  currency: 'USD',
  currencySymbol: '$',
  deliveryFee: 29,
  freeDeliveryThreshold: 499,
  minimumOrder: 0,
  taxRate: 0,
  taxName: '',
  enableEmailNotifications: true,
  enableSmsNotifications: false,
  enableOrderNotifications: true,
  enableStockAlerts: true,
}

/**
 * Returns the single app-wide settings document, creating it from defaults
 * the first time it is requested. This is the single source of truth that
 * both the admin and the customer application read from.
 */
export async function getAppSettings() {
  let setting = await Setting.findOne()
  if (!setting) {
    setting = await Setting.create(DEFAULT_SETTINGS)
  }
  return setting.toObject()
}

/**
 * Merges the given fields (whitelisted at the controller level) into the
 * settings document and persists them. Returns the updated settings object.
 */
export async function updateAppSettings(data) {
  let setting = await Setting.findOne()
  if (!setting) {
    setting = await Setting.create({ ...DEFAULT_SETTINGS, ...data })
    return setting.toObject()
  }

  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (data[key] !== undefined) setting[key] = data[key]
  }

  await setting.save()
  return setting.toObject()
}
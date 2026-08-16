import { create } from 'zustand'

import { settingsApi } from '../services/api/settings.api'
import { DELIVERY_CHARGE, FREE_DELIVERY_THRESHOLD, TAX_RATE } from '../constants/pricing.constants'

export const DEFAULT_SETTINGS = {
  storeName: 'Universal Wholesale',
  storeEmail: 'contact@universalwholesale.com',
  storePhone: '+91 98765 43210',
  storeAddress: '123 Market Street, Mumbai, Maharashtra 400001',
  storeTimings: 'Mon-Sat: 8:00 AM - 8:00 PM',
  currency: 'USD',
  currencySymbol: '$',
  deliveryFee: DELIVERY_CHARGE,
  freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
  minimumOrder: 0,
  taxRate: TAX_RATE * 100,
  taxName: 'GST',
  enableEmailNotifications: true,
  enableSmsNotifications: false,
  enableOrderNotifications: true,
  enableStockAlerts: true,
}

/**
 * Single client-side source of truth for store settings. Populated from the
 * backend (which itself persists them in MongoDB) so the customer application
 * always reflects admin-configured values instead of hardcoded constants.
 */
export const useSettingsStore = create((set, get) => ({
  settings: DEFAULT_SETTINGS,
  loaded: false,

  load: async () => {
    if (get().loaded) return

    try {
      const { data } = await settingsApi.get()
      set({ settings: { ...DEFAULT_SETTINGS, ...(data.data.settings || {}) }, loaded: true })
    } catch {
      set({ loaded: true })
    }
  },

  apply: (next) => set({ settings: { ...DEFAULT_SETTINGS, ...(next || {}) }, loaded: true }),
}))
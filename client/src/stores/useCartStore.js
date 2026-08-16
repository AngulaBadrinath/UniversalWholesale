import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { useSettingsStore } from './useSettingsStore'

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.product._id === product._id)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.product._id === product._id
                  ? { ...i, quantity: Math.min(i.quantity + quantity, 99) }
                  : i,
              ),
            }
          }
          return { items: [...state.items, { product, quantity }] }
        }),

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((i) => i.product._id !== productId),
        })),

      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.product._id !== productId)
              : state.items.map((i) =>
                  i.product._id === productId ? { ...i, quantity: Math.min(quantity, 99) } : i,
                ),
        })),

      clearCart: () => set({ items: [] }),

      getSubtotal: () => {
        const { items } = get()
        return items.reduce((sum, i) => sum + i.product.sellingPrice * i.quantity, 0)
      },

      getDiscount: () => {
        const { items } = get()
        return items.reduce(
          (sum, i) => sum + (i.product.mrp - i.product.sellingPrice) * i.quantity,
          0,
        )
      },

      getDeliveryCharges: () => {
        const { deliveryFee = 0, freeDeliveryThreshold = 0 } = useSettingsStore.getState().settings
        const subtotal = get().getSubtotal()
        return subtotal >= freeDeliveryThreshold ? 0 : deliveryFee
      },

      getTax: () => {
        const { taxRate = 0 } = useSettingsStore.getState().settings
        return Math.round(get().getSubtotal() * (taxRate / 100) * 100) / 100
      },

      getGrandTotal: () => {
        const subtotal = get().getSubtotal()
        const delivery = get().getDeliveryCharges()
        const tax = get().getTax()
        return Math.round((subtotal + delivery + tax) * 100) / 100
      },

      getItemCount: () => {
        return get().items.reduce((sum, i) => sum + i.quantity, 0)
      },
    }),
    {
      name: 'universal-wholesale-cart',
    },
  ),
)

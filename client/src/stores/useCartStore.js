import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { useSettingsStore } from './useSettingsStore'
import { roundCurrency } from '../utils/formatCurrency'

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity = 1) =>
        set((state) => {
          const prodId = product._id || product.id
          const normalizedProduct = { ...product, _id: prodId }
          const existing = state.items.find(
            (i) => (i.product._id || i.product.id) === prodId,
          )
          if (existing) {
            return {
              items: state.items.map((i) =>
                (i.product._id || i.product.id) === prodId
                  ? {
                      ...i,
                      product: { ...i.product, ...normalizedProduct },
                      quantity: Math.min(i.quantity + quantity, 99),
                    }
                  : i,
              ),
            }
          }
          return { items: [...state.items, { product: normalizedProduct, quantity }] }
        }),

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter(
            (i) => (i.product._id || i.product.id) !== productId,
          ),
        })),

      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter(
                  (i) => (i.product._id || i.product.id) !== productId,
                )
              : state.items.map((i) =>
                  (i.product._id || i.product.id) === productId
                    ? { ...i, quantity: Math.min(quantity, 99) }
                    : i,
                ),
        })),

      clearCart: () => set({ items: [] }),

      getSubtotal: () => {
        const { items } = get()
        const raw = items.reduce(
          (sum, i) => sum + (Number(i.product.sellingPrice) || 0) * i.quantity,
          0,
        )
        return roundCurrency(raw)
      },

      getDiscount: () => {
        const { items } = get()
        const raw = items.reduce(
          (sum, i) =>
            sum +
            ((Number(i.product.mrp) || Number(i.product.sellingPrice) || 0) -
              (Number(i.product.sellingPrice) || 0)) *
              i.quantity,
          0,
        )
        return Math.max(0, roundCurrency(raw))
      },

      getDeliveryCharges: () => {
        const { deliveryFee = 0, freeDeliveryThreshold = 0 } = useSettingsStore.getState().settings
        const subtotal = get().getSubtotal()
        return subtotal >= Number(freeDeliveryThreshold) ? 0 : roundCurrency(deliveryFee)
      },

      getTax: () => 0,

      getGrandTotal: () => {
        const subtotal = get().getSubtotal()
        const delivery = get().getDeliveryCharges()
        return roundCurrency(subtotal + delivery)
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

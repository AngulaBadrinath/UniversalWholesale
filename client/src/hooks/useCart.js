import { useCartStore } from '../stores/useCartStore'

export function useCart() {
  const store = useCartStore()

  return {
    items: store.items,

    addItem: store.addItem,
    removeItem: store.removeItem,
    updateQuantity: store.updateQuantity,
    clearCart: store.clearCart,

    subtotal: store.getSubtotal(),
    discount: store.getDiscount(),
    deliveryCharges: store.getDeliveryCharges(),
    tax: store.getTax(),
    grandTotal: store.getGrandTotal(),
    itemCount: store.getItemCount(),
  }
}

import { apiClient } from './axios'

export const cartApi = {
  get: () => apiClient.get('/cart'),
  add: (productId, quantity) => apiClient.post('/cart/items', { productId, quantity }),
  update: (productId, quantity) => apiClient.put(`/cart/items/${productId}`, { quantity }),
  remove: (productId) => apiClient.delete(`/cart/items/${productId}`),
  clear: () => apiClient.delete('/cart'),
}
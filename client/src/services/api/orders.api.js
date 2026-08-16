import { apiClient } from './axios'

export const ordersApi = {
      list: (params) => apiClient.get('/orders', { params }),

      getById: (id) => apiClient.get(`/orders/${id}`),

      create: (payload) => apiClient.post('/orders', payload),

      updateStatus: (id, status) => apiClient.patch(`/orders/${id}/status`, { status }),
      cancel: (id, reason) => apiClient.post(`/orders/${id}/cancel`, { reason }),
    }

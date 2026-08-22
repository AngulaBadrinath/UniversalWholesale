import { apiClient } from './axios'

export const adminApi = {
  dashboard: () => apiClient.get('/admin/dashboard'),
  products: {
    list: (params) => apiClient.get('/admin/products', { params }),
    create: (payload) => apiClient.post('/admin/products', payload),
    update: (id, payload) => apiClient.put(`/admin/products/${id}`, payload),
    delete: (id) => apiClient.delete(`/admin/products/${id}`),
  },
  categories: {
    list: (params) => apiClient.get('/admin/categories', { params }),
    create: (payload) => apiClient.post('/admin/categories', payload),
    update: (id, payload) => apiClient.put(`/admin/categories/${id}`, payload),
    toggleStatus: (id) => apiClient.put(`/admin/categories/${id}/toggle`),
    delete: (id) => apiClient.delete(`/admin/categories/${id}`),
  },
  orders: {
    list: (params) => apiClient.get('/admin/orders', { params }),
    getById: (id) => apiClient.get(`/admin/orders/${id}`),
    updateStatus: (id, status, note) => apiClient.put(`/admin/orders/${id}/status`, { status, note }),
  },
  customers: {
    list: (params) => apiClient.get('/admin/customers', { params }),
    getById: (id) => apiClient.get(`/admin/customers/${id}`),
    toggleStatus: (id) => apiClient.put(`/admin/customers/${id}/toggle`),
    resetPassword: (id) => apiClient.post(`/admin/customers/${id}/reset-password`),
  },
  reports: {
    sales: (params) => apiClient.get('/admin/reports/sales', { params }),
  },
  inventory: {
    alerts: () => apiClient.get('/admin/inventory/alerts'),
  },
    notifications: {
    list: (params) => apiClient.get('/admin/notifications', { params }),
    unreadCount: () => apiClient.get('/admin/notifications/unread-count'),
    markAllRead: () => apiClient.put('/admin/notifications/mark-all-read'),
  },
  contactMessages: {
    list: () => apiClient.get('/admin/contact-messages'),
    resolve: (id) => apiClient.put(`/admin/contact-messages/${id}/resolve`),
  },
}
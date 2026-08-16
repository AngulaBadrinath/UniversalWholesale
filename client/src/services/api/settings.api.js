import { apiClient } from './axios'

export const settingsApi = {
  get: () => apiClient.get('/settings'),
  update: (payload) => apiClient.put('/admin/settings', payload),
}
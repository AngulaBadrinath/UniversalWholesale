import { apiClient } from './axios'

export const usersApi = {
      updateProfile: (payload) => apiClient.put('/users/profile', payload),
    }

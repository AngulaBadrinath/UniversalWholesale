import { apiClient } from './axios'

export const authApi = {
      login: (credentials) => apiClient.post('/auth/login', credentials),
      signup: (payload) => apiClient.post('/auth/register', payload),
      logout: () => apiClient.post('/auth/logout'),
      getMe: () => apiClient.get('/auth/me'),
      refreshToken: (refreshToken) => apiClient.post('/auth/refresh', { refreshToken }),
      forgotPassword: (email) => apiClient.post('/auth/forgot-password', { email }),
      resetPassword: (token, password) =>
        apiClient.post('/auth/reset-password', { token, password }),
      verifyEmail: (token) => apiClient.post('/auth/verify-email', { token }),
      changePassword: (currentPassword, newPassword) =>
        apiClient.post('/auth/change-password', { currentPassword, newPassword }),
    }

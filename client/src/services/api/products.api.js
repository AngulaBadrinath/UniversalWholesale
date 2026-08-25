import { apiClient } from './axios'

export const productsApi = {
  list: (params, signal) => apiClient.get('/products', { params, signal }),
  getById: (id) => apiClient.get(`/products/${id}`),
  getBySlug: (slug) => apiClient.get(`/products/slug/${slug}`),
  getFeatured: () => apiClient.get('/products/featured'),
  getRelated: (id) => apiClient.get(`/products/${id}/related`),
  getSuggestions: (q, signal) => apiClient.get('/products/suggestions', { params: { q }, signal }),
}

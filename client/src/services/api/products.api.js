import { apiClient } from './axios'

export const productsApi = {
      list: (params) => apiClient.get('/products', { params }),
      getById: (id) => apiClient.get(`/products/${id}`),
      getBySlug: (slug) => apiClient.get(`/products/slug/${slug}`),
      getFeatured: () => apiClient.get('/products/featured'),
      getRelated: (id) => apiClient.get(`/products/${id}/related`),
      getSuggestions: (q) => apiClient.get('/products/suggestions', { params: { q } }),
    }

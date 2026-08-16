import { apiClient } from './axios'

export const categoriesApi = {
  list: () => apiClient.get('/categories'),
}

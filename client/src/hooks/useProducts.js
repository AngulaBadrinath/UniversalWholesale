import { useQuery } from '@tanstack/react-query'
import { productsApi } from '../services/api'

export const productKeys = {
  all: ['products'],
  lists: () => [...productKeys.all, 'list'],
  list: (params) => [...productKeys.lists(), params],
  details: () => [...productKeys.all, 'detail'],
  detail: (id) => [...productKeys.details(), id],
}

export function useProducts(params) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: ({ signal }) => productsApi.list(params, signal).then((res) => res.data.data),
    keepPreviousData: true,
  })
}

export function useProduct(id) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => productsApi.getById(id).then((res) => res.data.data.product),
    enabled: Boolean(id),
  })
}

export function useFeaturedProducts() {
  return useQuery({
    queryKey: [...productKeys.all, 'featured'],
    queryFn: () => productsApi.getFeatured().then((res) => res.data.data.products),
  })
}

export function useProductSuggestions(q) {
  const normalizedQuery = (q || '').trim().toLowerCase()
  return useQuery({
    queryKey: [...productKeys.all, 'suggestions', normalizedQuery],
    queryFn: ({ signal }) =>
      productsApi.getSuggestions(normalizedQuery, signal).then((res) => res.data.data),
    enabled: Boolean(normalizedQuery && normalizedQuery.length >= 2),
    staleTime: 30_000,
    keepPreviousData: false,
  })
}
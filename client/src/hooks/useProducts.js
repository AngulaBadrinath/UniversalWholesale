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
    queryFn: () => productsApi.list(params).then((res) => res.data.data),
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
  return useQuery({
    queryKey: [...productKeys.all, 'suggestions', q],
    queryFn: () => productsApi.getSuggestions(q).then((res) => res.data.data.suggestions),
    enabled: Boolean(q && q.length >= 2),
    staleTime: 30_000,
  })
}
import { useQuery } from '@tanstack/react-query'
import { categoriesApi } from '../services/api'

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.list().then((res) => res.data.data.categories),
    staleTime: 60_000,
  })
}

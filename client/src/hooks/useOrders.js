import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ordersApi } from '../services/api'

export const orderKeys = {
  all: ['orders'],

  lists: () => [...orderKeys.all, 'list'],

  list: (params) => [...orderKeys.lists(), params],

  details: () => [...orderKeys.all, 'detail'],

  detail: (id) => [...orderKeys.details(), id],
}

export function useOrders(params = {}) {
  return useQuery({
    queryKey: orderKeys.list(params),

    queryFn: () => ordersApi.list(params).then((res) => res.data.data),

    keepPreviousData: true,
  })
}

export function useOrder(id) {
  return useQuery({
    queryKey: orderKeys.detail(id),

    queryFn: () => ordersApi.getById(id).then((res) => res.data.data.order),

    enabled: Boolean(id),
  })
}

export function useCreateOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload) => ordersApi.create(payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: orderKeys.all,
      })
    },
  })
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }) => ordersApi.updateStatus(id, status),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: orderKeys.all,
      })

      queryClient.invalidateQueries({
        queryKey: orderKeys.detail(variables.id),
      })
    },
  })
}

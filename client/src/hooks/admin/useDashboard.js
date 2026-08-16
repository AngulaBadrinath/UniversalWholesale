import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../../services/api/admin.api'

export function useDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => adminApi.dashboard().then((res) => res.data.data),
  })

  const stats = data?.stats ?? {}
  const dashboard = {
    revenue: stats.totalRevenue ?? 0,
    totalOrders: stats.totalOrders ?? 0,
    pendingOrders: stats.pendingOrders ?? 0,
    deliveredOrders: stats.deliveredOrders ?? 0,
    totalProducts: stats.totalProducts ?? 0,
    totalCustomers: stats.totalCustomers ?? 0,
    lowStockProducts: data?.lowStockProducts ?? [],
    recentOrders: data?.recentOrders ?? [],
    recentCustomers: data?.recentCustomers ?? [],
  }

  return {
    dashboard,

    isLoading,
  }
}

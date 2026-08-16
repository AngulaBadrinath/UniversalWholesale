import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { FiDollarSign, FiPackage, FiShoppingBag, FiUsers, FiAlertTriangle } from 'react-icons/fi'
import { adminApi } from '../services/api'
import { PageSkeleton, ErrorState, Badge } from '../components/ui'
import { formatCurrency } from '../components/ui/Price'
import { STATUS_LABELS } from '../constants/orderStatus'

const STATUS_BADGE_CLASS = {
  pending: 'admin-badge--pending',
  confirmed: 'admin-badge--confirmed',
  preparing: 'admin-badge--preparing',
  ready_for_delivery: 'admin-badge--ready_for_delivery',
  delivered: 'admin-badge--delivered',
  cancelled: 'admin-badge--cancelled',
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="admin-stat-card">
      <div className="admin-stat-card__icon">
        <Icon aria-hidden="true" />
      </div>
      <div className="admin-stat-card__body">
        <span className="admin-stat-card__label">{label}</span>
        <strong className="admin-stat-card__value">{value}</strong>
      </div>
    </div>
  )
}

export function AdminDashboardPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => adminApi.dashboard().then((res) => res.data.data),
  })

  if (isLoading) return <PageSkeleton rows={6} />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const { stats, recentOrders } = data

  const statCards = [
    { icon: FiDollarSign, label: 'Total Revenue', value: formatCurrency(stats.totalRevenue) },
    { icon: FiDollarSign, label: 'Today Revenue', value: formatCurrency(stats.todayRevenue) },
    { icon: FiShoppingBag, label: 'Total Orders', value: stats.totalOrders },
    { icon: FiShoppingBag, label: 'Today Orders', value: stats.todayOrders },
    { icon: FiUsers, label: 'Total Customers', value: stats.totalCustomers },
    { icon: FiPackage, label: 'Total Products', value: stats.totalProducts },
    { icon: FiAlertTriangle, label: 'Low Stock', value: stats.lowStockCount },
    { icon: FiAlertTriangle, label: 'Out of Stock', value: stats.outOfStockCount },
  ]

  return (
    <div className="shell page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ADMIN</p>
          <h1>Dashboard</h1>
        </div>
      </div>

      <div className="admin-stats-grid">
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <section className="admin-section">
        <div className="admin-section__header">
          <h2>Recent orders</h2>
          <Link className="button button--ghost button--sm" to="/admin/orders">
            View all
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="empty-state">No recent orders.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Date</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order._id}>
                  <td>
                    <Link to={`/admin/orders/${order._id}`}>{order.orderNumber}</Link>
                  </td>
                  <td>{order.user?.name || 'N/A'}</td>
                  <td>
                    <Badge className={STATUS_BADGE_CLASS[order.status] || ''}>
                      {STATUS_LABELS[order.status] || order.status}
                    </Badge>
                  </td>
                  <td>{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="text-right">{formatCurrency(order.grandTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}

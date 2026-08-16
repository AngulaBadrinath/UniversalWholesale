import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { FiEye } from 'react-icons/fi'
import { adminApi } from '../services/api'
import { PageSkeleton, ErrorState, EmptyState, Pagination, Input } from '../components/ui'
import { formatCurrency } from '../components/ui/Price'
import { STATUS_LABELS, ORDER_STATUS } from '../constants/orderStatus'

const STATUS_BADGE_CLASS = {
  [ORDER_STATUS.PENDING]: 'admin-badge--pending',
  [ORDER_STATUS.CONFIRMED]: 'admin-badge--confirmed',
  [ORDER_STATUS.PREPARING]: 'admin-badge--preparing',
  [ORDER_STATUS.READY_FOR_DELIVERY]: 'admin-badge--ready_for_delivery',
  [ORDER_STATUS.DELIVERED]: 'admin-badge--delivered',
  [ORDER_STATUS.CANCELLED]: 'admin-badge--cancelled',
}

const STATUS_FILTER = [
  { value: '', label: 'All orders' },
  { value: ORDER_STATUS.PENDING, label: 'Pending' },
  { value: ORDER_STATUS.CONFIRMED, label: 'Confirmed' },
  { value: ORDER_STATUS.PREPARING, label: 'Preparing' },
  { value: ORDER_STATUS.READY_FOR_DELIVERY, label: 'Ready for delivery' },
  { value: ORDER_STATUS.DELIVERED, label: 'Delivered' },
  { value: ORDER_STATUS.CANCELLED, label: 'Cancelled' },
]

export function AdminOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const status = searchParams.get('status') || ''
  const page = Number(searchParams.get('page') || 1)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'orders', page, status, q],
    queryFn: () => adminApi.orders.list({ page, limit: 20, status, q }).then((res) => res.data.data),
    keepPreviousData: true,
  })

  const handleFilterChange = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    next.set('page', '1')
    setSearchParams(next)
  }

  return (
    <div className="shell page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ADMIN</p>
          <h1>Orders</h1>
        </div>
      </div>

      <div className="admin-filters">
        <div className="admin-filters__group">
          <label>Search</label>
          <Input
            placeholder="Order number..."
            value={q}
            onChange={(e) => handleFilterChange('q', e.target.value.trim())}
            className="w-48"
          />
        </div>
        <div className="admin-filters__group">
          <label>Status</label>
          <select
            className="field__input"
            value={status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            {STATUS_FILTER.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading && <PageSkeleton rows={4} />}
      {isError && <ErrorState onRetry={() => refetch()} />}

      {!isLoading && !isError && data?.orders?.length === 0 && (
        <EmptyState title="No orders found" description="Orders will appear here once customers place them." />
      )}

      {!isLoading && !isError && data?.orders?.length > 0 && (
        <>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th className="text-center">Items</th>
                <th>Status</th>
                <th>Date</th>
                <th className="text-right">Total</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.orders.map((order) => (
                <tr key={order._id}>
                  <td>
                    <Link to={`/admin/orders/${order._id}`}>{order.orderNumber}</Link>
                  </td>
                  <td>{order.user?.name || 'N/A'}</td>
                  <td className="text-center">{order.items?.length || 0}</td>
                  <td>
                    <span className={`admin-badge ${STATUS_BADGE_CLASS[order.status] || ''}`}>
                      {STATUS_LABELS[order.status] || order.status}
                    </span>
                  </td>
                  <td>{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="text-right">{formatCurrency(order.grandTotal)}</td>
                  <td className="admin-actions">
                    <Link
                      className="admin-actions__btn"
                      to={`/admin/orders/${order._id}`}
                      aria-label={`View ${order.orderNumber}`}
                    >
                      <FiEye aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.pagination?.pages > 1 && (
            <Pagination
              page={data.pagination.page}
              totalPages={data.pagination.pages}
              onChange={(p) => setSearchParams({ q, status, page: String(p) })}
            />
          )}
        </>
      )}
    </div>
  )
}

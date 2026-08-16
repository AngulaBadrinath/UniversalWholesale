import { FiArrowLeft } from 'react-icons/fi'
import { Link } from 'react-router-dom'

import { OrderStatusBadge } from './OrderStatusBadge'

export function OrderHeader({ order }) {
  return (
    <div className="admin-page-header">
      <div>
        <Link to="/admin/orders" className="button button--ghost">
          <FiArrowLeft />
          Back to Orders
        </Link>

        <h1 style={{ marginTop: 16 }}>{order.orderNumber}</h1>

        <p>Created {new Date(order.createdAt).toLocaleString()}</p>
      </div>

      <div
        style={{
          display: 'flex',
          gap: 12,
          alignItems: 'center',
        }}
      >
        <OrderStatusBadge status={order.status} />

        <OrderStatusBadge status={order.paymentStatus} />
      </div>
    </div>
  )
}

import { FiCalendar, FiPackage, FiDollarSign, FiTruck, FiEye, FiRefreshCw } from 'react-icons/fi'
import { Button } from './Button'
import { Price } from './Price'

const STATUS_CONFIG = {
  pending: {
    label: 'Pending',
    className: 'status-badge status-badge--pending',
  },
  confirmed: {
    label: 'Confirmed',
    className: 'status-badge status-badge--confirmed',
  },
  preparing: {
    label: 'preparing',
    className: 'status-badge status-badge--preparing',
  },
  ready_for_delivery: {
    label: 'Ready for Delivery',
    className: 'status-badge status-badge--ready_for_delivery',
  },
  delivered: {
    label: 'Delivered',
    className: 'status-badge status-badge--delivered',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'status-badge status-badge--cancelled',
  },
}

export function OrderCard({ order, onReorder }) {
  const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending

  return (
    <article className="order-card">
      {/* Header */}

      <div className="order-card__header">
        <div>
          <p className="order-card__id">Order #{order.orderNumber || order._id}</p>

          <small className="order-card__date">
            <FiCalendar />
            {new Date(order.createdAt).toLocaleDateString()}
          </small>
        </div>

        <span className={status.className}>{status.label}</span>
      </div>

      {/* Body */}

      <div className="order-card__body">
        <div className="order-card__info">
          <div>
            <span>Products</span>

            <strong>
              <FiPackage />

              {order.items.length}
            </strong>
          </div>

          <div>
            <span>Total</span>

            <strong>
              <Price amount={order.grandTotal ?? order.total ?? 0} />
            </strong>
          </div>

          <div>
            <span>Payment</span>

            <strong>
              <FiDollarSign />
              COD
            </strong>
          </div>

          <div>
            <span>Delivery</span>

            <strong>
              <FiTruck />

              {order.status === 'delivered' ? 'Delivered' : 'In Progress'}
            </strong>
          </div>
        </div>
      </div>

      {/* Footer */}

      <div className="order-card__footer">
        <Button to={`/orders/${order._id}`} className="button--soft">
          <FiEye />
          View Details
        </Button>

        <Button className="button--primary" onClick={() => onReorder?.(order)}>
          <FiRefreshCw />
          Reorder
        </Button>
      </div>
    </article>
  )
}

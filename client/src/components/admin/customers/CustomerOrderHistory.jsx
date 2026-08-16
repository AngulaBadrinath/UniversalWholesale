import { Link } from 'react-router-dom'

import { formatCurrency } from '../../ui/Price'
import { OrderStatusBadge } from '../orders'

export function CustomerOrderHistory({ customer }) {
  return (
    <section className="admin-card">
      <div className="admin-card__header">
        <h3>Order History</h3>
      </div>

      <div className="admin-card__body">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>

              <th>Status</th>

              <th>Total</th>

              <th>Date</th>

              <th />
            </tr>
          </thead>

          <tbody>
            {customer.orders.map((order) => (
              <tr key={order._id}>
                <td>{order.orderNumber}</td>

                <td>
                  <OrderStatusBadge status={order.status} />
                </td>

                <td>{formatCurrency(order.grandTotal ?? order.total ?? 0)}</td>

                <td>{new Date(order.createdAt).toLocaleDateString()}</td>

                <td>
                  <Link className="button button--soft" to={`/admin/orders/${order._id}`}>
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

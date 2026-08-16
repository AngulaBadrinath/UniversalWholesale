import { Link } from 'react-router-dom'
import { FiEye } from 'react-icons/fi'

import { SectionCard } from '..'
import { Price } from '../../../ui/Price'
import { StatusBadge } from '../../../ui'

export function RecentOrders({ orders = [] }) {
  return (
    <SectionCard
      title="Recent Orders"
      actions={
        <Link to="/admin/orders" className="admin-btn admin-btn--secondary">
          View All
        </Link>
      }
    >
      <table className="admin-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Business</th>
            <th>Total</th>
            <th>Status</th>
            <th />
          </tr>
        </thead>

        <tbody>
          {orders.length === 0 ? (
            <tr>
              <td colSpan={5} className="admin-table__empty-cell">
                No recent orders
              </td>
            </tr>
          ) : (
            orders.map((order) => (
              <tr key={order._id}>
                <td>{order.orderNumber}</td>

                <td>{order.shippingAddress?.businessName}</td>

                <td>
                  <Price amount={order.grandTotal ?? order.total ?? order.totalAmount ?? 0} />
                </td>

                <td>
                  <StatusBadge status={order.status} />
                </td>

                <td>
                  <Link
                    to={`/admin/orders/${order._id}`}
                    className="admin-btn admin-btn--secondary"
                  >
                    <FiEye />
                    View
                  </Link>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </SectionCard>
  )
}

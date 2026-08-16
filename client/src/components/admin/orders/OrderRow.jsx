import { FiEye } from 'react-icons/fi'
import { Link } from 'react-router-dom'

import { formatCurrency } from '../../ui/Price'
import { OrderStatusBadge } from './OrderStatusBadge'

export function OrderRow({ order }) {
  return (
    <tr>
      <td>{order.orderNumber}</td>

      <td>{order.shippingAddress.ownerName}</td>

      <td>{order.shippingAddress.businessName}</td>

      <td>{order.items.length}</td>

      <td>{formatCurrency(order.grandTotal)}</td>

      <td>{order.paymentMethod}</td>

      <td>
        <OrderStatusBadge status={order.status} />
      </td>

      <td>{new Date(order.createdAt).toLocaleDateString()}</td>

      <td>
        <Link to={`/admin/orders/${order._id}`} className="button button--soft">
          <FiEye />
        </Link>
      </td>
    </tr>
  )
}

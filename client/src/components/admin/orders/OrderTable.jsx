import { OrderRow } from './OrderRow'

export function OrderTable({ orders }) {
  if (!orders.length) {
    return (
      <div className="admin-empty">
        <h3>No orders found</h3>

        <p>Try changing your search or filters.</p>
      </div>
    )
  }

  return (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Business</th>
            <th>Items</th>
            <th>Total</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Date</th>
            <th />
          </tr>
        </thead>

        <tbody>
          {orders.map((order) => (
            <OrderRow key={order._id} order={order} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

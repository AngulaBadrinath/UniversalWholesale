import { formatCurrency } from '../../ui/Price'

export function CustomerSummaryCard({ customer }) {
  const average = customer.orders.length ? customer.totalSpent / customer.orders.length : 0

  const lastOrder = customer.orders.length
    ? customer.orders.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]
    : null

  return (
    <section className="admin-card">
      <div className="admin-card__header">
        <h3>Summary</h3>
      </div>

      <div className="admin-card__body">
        <div className="summary-item">
          <span>Total Orders</span>

          <strong>{customer.orders.length}</strong>
        </div>

        <div className="summary-item">
          <span>Total Revenue</span>

          <strong>{formatCurrency(customer.totalSpent)}</strong>
        </div>

        <div className="summary-item">
          <span>Average Order</span>

          <strong>{formatCurrency(average)}</strong>
        </div>

        <div className="summary-item">
          <span>Last Order</span>

          <strong>{lastOrder ? new Date(lastOrder.createdAt).toLocaleDateString() : '-'}</strong>
        </div>
      </div>
    </section>
  )
}

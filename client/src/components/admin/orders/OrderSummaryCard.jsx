import { formatCurrency } from '../../ui/Price'

export function OrderSummaryCard({ order }) {
  return (
    <section className="admin-card">
      <div className="admin-card__header">
        <h3>Order Summary</h3>
      </div>

      <div className="admin-card__body">
        {order.items.map((item) => (
          <div key={item.sku} className="summary-item">
            <span>
              {item.name} × {item.quantity}
            </span>

            <strong>{formatCurrency(item.quantity * item.sellingPrice)}</strong>
          </div>
        ))}

        <hr />

        <div className="summary-item">
          <span>Subtotal</span>

          <strong>{formatCurrency(order.subtotal)}</strong>
        </div>

        {order.discountAmount > 0 && (
          <div className="summary-item">
            <span>Discount</span>

            <strong>-{formatCurrency(order.discountAmount)}</strong>
          </div>
        )}

        <div className="summary-item">
          <span>Delivery</span>

          <strong>{formatCurrency(order.deliveryCharges)}</strong>
        </div>

        <div className="summary-item">
          <span>Tax</span>

          <strong>{formatCurrency(order.tax)}</strong>
        </div>

        <div
          className="summary-item"
          style={{
            fontWeight: 700,
            fontSize: '1.05rem',
          }}
        >
          <span>Total</span>

          <strong>{formatCurrency(order.grandTotal)}</strong>
        </div>
      </div>
    </section>
  )
}

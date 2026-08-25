import { formatCurrency, roundCurrency } from '../../../utils/formatCurrency'

export function OrderSummaryCard({ order }) {
  return (
    <section className="admin-card">
      <div className="admin-card__header">
        <h3>Order Summary</h3>
      </div>

      <div className="admin-card__body">
        {order?.items?.map((item, idx) => {
          const name = item.name || item.product?.name || 'Product'
          const qty = Number(item.quantity ?? 1)
          const price = roundCurrency(Number(item.sellingPrice ?? item.price ?? 0))
          const itemKey =
            item.sku ||
            (typeof item.product === 'object' ? item.product?._id : item.product) ||
            item._id ||
            idx

          return (
            <div key={itemKey} className="summary-item summary-item--product">
              <span>
                {name} × {qty}
              </span>

              <strong>{formatCurrency(roundCurrency(qty * price))}</strong>
            </div>
          )
        })}

        <hr />

        <div className="summary-item">
          <span>Subtotal</span>

          <strong>{formatCurrency(order?.subtotal || 0)}</strong>
        </div>

        {order?.discountAmount > 0 && (
          <div className="summary-item">
            <span>Discount</span>

            <strong>-{formatCurrency(order.discountAmount)}</strong>
          </div>
        )}

        <div className="summary-item">
          <span>Delivery</span>

          <strong>{formatCurrency(order?.deliveryCharges || 0)}</strong>
        </div>

        <div
          className="summary-item summary-item--total"
          style={{
            fontWeight: 700,
            fontSize: '1.05rem',
          }}
        >
          <span>Total</span>

          <strong>{formatCurrency(order?.grandTotal ?? order?.total ?? 0)}</strong>
        </div>
      </div>
    </section>
  )
}

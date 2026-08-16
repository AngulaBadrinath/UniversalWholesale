import { formatCurrency } from '../../ui/Price'

export function OrderProductsTable({ order }) {
  return (
    <section className="admin-card">
      <div className="admin-card__header">
        <h3>Products</h3>
      </div>

      <div className="admin-card__body">
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Brand</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              {order.items.map((item) => (
                <tr key={item.sku}>
                  <td>
                    <div className="admin-product-cell">
                      <img src={item.image} alt={item.name} />

                      <div>
                        <strong>{item.name}</strong>

                        <small>{item.weight}</small>
                      </div>
                    </div>
                  </td>

                  <td>{item.brand}</td>

                  <td>{item.quantity}</td>

                  <td>{formatCurrency(item.sellingPrice)}</td>

                  <td>
                    <strong>{formatCurrency(item.sellingPrice * item.quantity)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

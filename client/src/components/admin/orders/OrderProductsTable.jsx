import { formatCurrency, roundCurrency } from '../../../utils/formatCurrency'
import { getProductImage } from '../../../utils/productImage'

export function OrderProductsTable({ order }) {
  return (
    <section className="admin-card">
      <div className="admin-card__header">
        <h3>Products ({order?.items?.length || 0})</h3>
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
              {order?.items?.map((item, idx) => {
                const image = getProductImage(item)
                const name = item.name || item.product?.name || 'Product'
                const brand = item.brand || item.product?.brand || '—'
                const weight = item.weight || item.packSize || item.unit || ''
                const price = roundCurrency(Number(item.sellingPrice ?? item.price ?? 0))
                const qty = Number(item.quantity ?? 1)
                const itemKey =
                  item.sku ||
                  (typeof item.product === 'object' ? item.product?._id : item.product) ||
                  item._id ||
                  idx

                return (
                  <tr key={itemKey}>
                    <td>
                      <div className="admin-product-cell">
                        <img
                          src={image}
                          alt={name}
                          onError={(e) => {
                            e.currentTarget.src = '/placeholder-product.png'
                          }}
                        />

                        <div>
                          <strong>{name}</strong>
                          {weight && <small>{weight}</small>}
                        </div>
                      </div>
                    </td>

                    <td>{brand}</td>

                    <td>{qty}</td>

                    <td>{formatCurrency(price)}</td>

                    <td>
                      <strong>{formatCurrency(roundCurrency(price * qty))}</strong>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

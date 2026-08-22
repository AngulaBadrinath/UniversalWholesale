import { ProductRow } from './ProductRow'

export function ProductTable({ products, onEdit, onDelete }) {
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
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th width="90">Actions</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <ProductRow key={product._id} product={product} onEdit={onEdit} onDelete={onDelete} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

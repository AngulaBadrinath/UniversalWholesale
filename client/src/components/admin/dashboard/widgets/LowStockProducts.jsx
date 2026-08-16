import { Link } from 'react-router-dom'
import { FiAlertTriangle } from 'react-icons/fi'

import { SectionCard } from '..'

export function LowStockProducts({ products = [] }) {
  return (
    <SectionCard
      title="Low Stock Products"
      actions={
        <Link to="/admin/inventory" className="admin-btn admin-btn--secondary">
          Manage Inventory
        </Link>
      }
    >
      <table className="admin-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Stock</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {products.length === 0 ? (
            <tr>
              <td colSpan={4} className="admin-table__empty-cell">
                No low stock products 🎉
              </td>
            </tr>
          ) : (
            products.map((product) => (
              <tr key={product._id}>
                <td>{product.name}</td>

                <td>{product.category?.name ?? product.category ?? '-'}</td>

                <td>{product.stock}</td>

                <td>
                  <span className="admin-badge admin-badge--warning">
                    <FiAlertTriangle className="admin-badge__icon" />
                    Low Stock
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </SectionCard>
  )
}
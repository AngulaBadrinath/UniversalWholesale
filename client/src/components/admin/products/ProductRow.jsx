import { FiEdit2, FiTrash2 } from 'react-icons/fi'

import { Price } from '../../ui/Price'
import { getProductImage } from '../../../utils/productImage'

export function ProductRow({ product, onEdit, onDelete }) {
  const stockStatus =
    product.stock === 0 ? 'Out of Stock' : product.stock <= 10 ? 'Low Stock' : 'In Stock'

  const badgeClass =
    product.stock === 0
      ? 'admin-badge admin-badge--danger'
      : product.stock <= 10
        ? 'admin-badge admin-badge--warning'
        : 'admin-badge admin-badge--success'

  return (
    <tr>
      <td>
        <img
          src={getProductImage(product)}
          alt={product.name}
          className="admin-product-image"
          onError={(e) => {
            e.currentTarget.src = '/placeholder-product.svg'
          }}
        />
      </td>

      <td>
        <strong>{product.name}</strong>

        <br />

        <small>{product.brand}</small>
      </td>

      <td>{product.category?.name}</td>

      <td>
        <Price amount={product.sellingPrice} />
      </td>

      <td>{product.stock}</td>

      <td>
        <span className={badgeClass}>{stockStatus}</span>
      </td>

      <td>
        <div className="admin-row-actions">
          <button className="admin-icon-btn" onClick={() => onEdit(product)}>
            <FiEdit2 />
          </button>

          <button
            className="admin-icon-btn admin-icon-btn--danger"
            onClick={() => onDelete(product)}
          >
            <FiTrash2 />
          </button>
        </div>
      </td>
    </tr>
  )
}

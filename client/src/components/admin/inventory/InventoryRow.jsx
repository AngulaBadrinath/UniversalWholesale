import { FiEdit3 } from 'react-icons/fi'

import { formatCurrency, roundCurrency } from '../../../utils/formatCurrency'
import { InventoryStatusBadge } from './InventoryStatusBadge'

export function InventoryRow({ product, onAdjustStock }) {
  function handleClick() {
    onAdjustStock?.(product)
  }

  return (
    <tr>
      <td>
        <div className="admin-product-cell">
          <img src={product.images?.[0]} alt={product.name} />

          <div>
            <strong>{product.name}</strong>
            <small>{product.brand}</small>
          </div>
        </div>
      </td>

      <td>{product.sku}</td>

      <td>{product.category?.name}</td>

      <td>
        <strong>{product.stock}</strong>
      </td>

      <td>
        <InventoryStatusBadge stock={product.stock} threshold={product.lowStockThreshold} />
      </td>

      <td>{formatCurrency(roundCurrency((Number(product.stock) || 0) * (Number(product.sellingPrice) || 0)))}</td>

      <td>
        <button type="button" className="button button--soft" onClick={handleClick}>
          <FiEdit3 />
        </button>
      </td>
    </tr>
  )
}

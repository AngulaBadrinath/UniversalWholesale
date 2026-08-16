export function InventoryStatusBadge({ stock, threshold = 10 }) {
  let label = 'In Stock'
  let className = 'inventory-status inventory-status--success'

  if (stock === 0) {
    label = 'Out of Stock'
    className = 'inventory-status inventory-status--danger'
  } else if (stock <= threshold) {
    label = `Low Stock (≤ ${threshold})`
    className = 'inventory-status inventory-status--warning'
  }

  return <span className={className}>{label}</span>
}

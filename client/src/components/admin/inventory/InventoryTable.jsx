import { InventoryRow } from './InventoryRow'

export function InventoryTable({ inventory = [], onAdjustStock }) {
  if (!inventory.length) {
    return (
      <div className="admin-empty">
        <h3>No Products Found</h3>

        <p>Try changing your filters.</p>
      </div>
    )
  }

  return (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>SKU</th>
            <th>Category</th>
            <th>Stock</th>
            <th>Status</th>
            <th>Inventory Value</th>
            <th />
          </tr>
        </thead>

        <tbody>
          {inventory.map((product) => (
            <InventoryRow key={product._id} product={product} onAdjustStock={onAdjustStock} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../services/api'
import { PageSkeleton, ErrorState, EmptyState, Badge } from '../components/ui'
import { formatCurrency } from '../components/ui/Price'

export function AdminInventoryPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'inventory'],
    queryFn: () => adminApi.inventory.alerts().then((res) => res.data.data),
  })

  if (isLoading) return <PageSkeleton rows={5} />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const { lowStock, outOfStock } = data

  return (
    <div className="shell page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ADMIN</p>
          <h1>Inventory alerts</h1>
        </div>
      </div>

      <section className="admin-section">
        <h2>Low stock ({lowStock.length})</h2>
        {lowStock.length === 0 ? (
          <EmptyState title="No low stock items" description="All products are sufficiently stocked." />
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th className="text-right">Stock</th>
                <th className="text-right">Threshold</th>
                <th className="text-right">Price</th>
                <th className="text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {lowStock.map((product) => (
                <tr key={product._id}>
                  <td>{product.name}</td>
                  <td>{product.sku || 'N/A'}</td>
                  <td className="text-right">{product.stock}</td>
                  <td className="text-right">{product.lowStockThreshold || 10}</td>
                  <td className="text-right">{product.sellingPrice ? formatCurrency(product.sellingPrice) : 'N/A'}</td>
                  <td className="text-center">
                    <Badge className="admin-badge admin-badge--preparing">Low</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="admin-section">
        <h2>Out of stock ({outOfStock.length})</h2>
        {outOfStock.length === 0 ? (
          <EmptyState title="No out-of-stock items" description="All products are in stock." />
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th className="text-right">Stock</th>
                <th className="text-right">Price</th>
                <th className="text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {outOfStock.map((product) => (
                <tr key={product._id}>
                  <td>{product.name}</td>
                  <td>{product.sku || 'N/A'}</td>
                  <td className="text-right">{product.stock}</td>
                  <td className="text-right">{product.sellingPrice ? formatCurrency(product.sellingPrice) : 'N/A'}</td>
                  <td className="text-center">
                    <Badge className="admin-badge admin-badge--cancelled">Out</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}

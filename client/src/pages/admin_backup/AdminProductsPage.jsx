import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { FiEdit, FiTrash2, FiRefreshCw } from 'react-icons/fi'
import { adminApi } from '../services/api'
import { PageSkeleton, ErrorState, EmptyState, Pagination, Input } from '../components/ui'
import { formatCurrency } from '../components/ui/Price'

export function AdminProductsPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [editingId, setEditingId] = useState(null)
  const [stockValue, setStockValue] = useState('')
  const queryClient = useQueryClient()

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'products', page, search],
    queryFn: () => adminApi.products.list({ page, limit: 20, q: search }).then((res) => res.data.data),
    keepPreviousData: true,
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => adminApi.products.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] })
      setEditingId(null)
      setStockValue('')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => adminApi.products.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'products'] }),
  })

  const handleStockUpdate = (product) => {
    const stock = parseInt(stockValue, 10)
    if (isNaN(stock)) return
    updateMutation.mutate({
      id: product._id,
      payload: { stock },
    })
  }

  return (
    <div className="shell page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ADMIN</p>
          <h1>Products</h1>
        </div>
      </div>

      <div className="admin-filters">
        <div className="admin-filters__group">
          <label>Search</label>
          <Input
            placeholder="Product name or SKU..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="w-64"
          />
        </div>
        <button className="button button--ghost button--sm" onClick={() => refetch()}>
          <FiRefreshCw aria-hidden="true" /> Refresh
        </button>
      </div>

      {isLoading && <PageSkeleton rows={4} />}
      {isError && <ErrorState onRetry={() => refetch()} />}

      {!isLoading && !isError && data?.products?.length === 0 && (
        <EmptyState title="No products found" description="No products match your search." />
      )}

      {!isLoading && !isError && data?.products?.length > 0 && (
        <>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Brand</th>
                <th className="text-right">Price</th>
                <th className="text-center">Stock</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.products.map((product) => (
                <tr key={product._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {product.images?.[0] && (
                        <img src={product.images[0]} alt={product.name} style={{ width: '32px', height: '32px', objectFit: 'contain', borderRadius: '4px' }} />
                      )}
                      <span>{product.name}</span>
                    </div>
                  </td>
                  <td>{product.sku || 'N/A'}</td>
                  <td>{product.brand || 'N/A'}</td>
                  <td className="text-right">
                    {product.sellingPrice ? formatCurrency(product.sellingPrice) : 'N/A'}
                  </td>
                  <td className="text-center">
                    {editingId === product._id ? (
                      <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'center' }}>
        <input
          type="number"
          min="0"
          value={stockValue}
                          onChange={(e) => setStockValue(e.target.value)}
                          style={{ width: '60px', textAlign: 'center' }}
                        />
                        <button
                          className="admin-actions__btn"
                          onClick={() => handleStockUpdate(product)}
                          disabled={updateMutation.isPending}
                          aria-label="Save"
                        >
                          ✓
                        </button>
                        <button
                          className="admin-actions__btn"
                          onClick={() => { setEditingId(null); setStockValue('') }}
                          aria-label="Cancel"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <>
        <span>{product.stock || 0}</span>
                        <button
                          className="admin-actions__btn"
                          onClick={() => { setEditingId(product._id); setStockValue(String(product.stock || 0)) }}
                          aria-label="Edit stock"
                        >
                          <FiEdit aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </td>
                  <td className="admin-actions">
                    <button
                      className="admin-actions__btn admin-actions__btn--danger"
                      onClick={() => deleteMutation.mutate(product._id)}
                      disabled={deleteMutation.isPending}
                      aria-label={`Delete ${product.name}`}
                    >
                      <FiTrash2 aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.pagination?.pages > 1 && (
            <Pagination
              page={data.pagination.page}
              totalPages={data.pagination.pages}
              onChange={(p) => setPage(p)}
            />
          )}
        </>
      )}
    </div>
  )
}

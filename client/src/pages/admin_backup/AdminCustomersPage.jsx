import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { FiRefreshCw, FiToggleLeft, FiKey } from 'react-icons/fi'
import { adminApi } from '../services/api'
import { PageSkeleton, ErrorState, EmptyState, Pagination, Badge, Input } from '../components/ui'

const STATUS_BADGE = {
  true: 'admin-badge--delivered',
  false: 'admin-badge--cancelled',
}

export function AdminCustomersPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const queryClient = useQueryClient()

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'customers', page, search],
    queryFn: () => adminApi.customers.list({ page, limit: 20, q: search }).then((res) => res.data.data),
    keepPreviousData: true,
  })

  const toggleMutation = useMutation({
    mutationFn: (id) => adminApi.customers.toggleStatus(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] }),
  })

  const resetMutation = useMutation({
    mutationFn: (id) => adminApi.customers.resetPassword(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] }),
  })

  return (
    <div className="shell page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ADMIN</p>
          <h1>Customers</h1>
        </div>
      </div>

      <div className="admin-filters">
        <div className="admin-filters__group">
          <label>Search</label>
          <Input
            placeholder="Name, email or phone..."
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

      {!isLoading && !isError && data?.customers?.length === 0 && (
        <EmptyState title="No customers found" description="No customers match your search." />
      )}

      {!isLoading && !isError && data?.customers?.length > 0 && (
        <>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email</th>
                <th>Phone</th>
                <th className="text-center">Orders</th>
                <th className="text-right">Total spent</th>
                <th className="text-center">Status</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.customers.map((customer) => (
                <tr key={customer._id}>
                  <td>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.phone || 'N/A'}</td>
                  <td className="text-center">{customer.ordersCount || 0}</td>
                  <td className="text-right">{customer.totalSpent ? `$${customer.totalSpent}` : '$0.00'}</td>
                  <td className="text-center">
                    <Badge className={STATUS_BADGE[String(customer.isActive)] || ''}>
                      {customer.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="admin-actions">
                    <button
                      className={`admin-actions__btn ${customer.isActive ? 'admin-actions__btn--danger' : ''}`}
                      onClick={() => toggleMutation.mutate(customer._id)}
                      disabled={toggleMutation.isPending}
                      aria-label={customer.isActive ? 'Deactivate' : 'Activate'}
                      title={customer.isActive ? 'Deactivate' : 'Activate'}
                    >
                      <FiToggleLeft aria-hidden="true" />
                    </button>
                    <button
                      className="admin-actions__btn"
                      onClick={() => resetMutation.mutate(customer._id)}
                      disabled={resetMutation.isPending}
                      aria-label={`Reset password for ${customer.name}`}
                      title="Reset password"
                    >
                      <FiKey aria-hidden="true" />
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

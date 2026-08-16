import { OrderStats, OrderToolbar, OrderTable } from '../components/admin/orders'

import { Button, ErrorState, Pagination, PageSkeleton } from '../components/ui'

import { useAdminOrders } from '../hooks/admin/useAdminOrders'

export function AdminOrdersPage() {
  const {
    orders,
    loading,
    error,
    reload,

    totalOrders,
    pendingOrders,
    deliveredOrders,
    cancelledOrders,

    search,
    setSearch,

    status,
    setStatus,

    page,
    setPage,
    pages,
  } = useAdminOrders()

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Orders</h1>

          <p>Manage customer wholesale orders</p>
        </div>

        <Button className="button--soft" onClick={reload} loading={loading}>
          Refresh
        </Button>
      </div>

      <OrderStats
        totalOrders={totalOrders}
        pendingOrders={pendingOrders}
        deliveredOrders={deliveredOrders}
        cancelledOrders={cancelledOrders}
      />

      <OrderToolbar search={search} setSearch={setSearch} status={status} setStatus={setStatus} />

      {loading && <div className="admin-mt"><PageSkeleton rows={6} /></div>}

      {!loading && error && (
        <div className="admin-mt">
          <ErrorState title="Could not load orders" description={error} onRetry={reload} />
        </div>
      )}

      {!loading && !error && <OrderTable orders={orders} />}

      {!loading && !error && pages > 1 && (
        <div className="admin-mt">
          <Pagination page={page} totalPages={pages} onChange={setPage} />
        </div>
      )}
    </div>
  )
}

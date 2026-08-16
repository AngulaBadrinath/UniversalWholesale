import { CustomerStats, CustomerToolbar, CustomerTable } from '../components/admin/customers'

import { Button, ErrorState, Pagination, PageSkeleton } from '../components/ui'

import { useAdminCustomers } from '../hooks/admin/useAdminCustomers'

export function AdminCustomersPage() {
  const {
    customers,
    loading,
    error,
    reload,
    busyAction,

    totalCustomers,
    activeCustomers,
    deactivatedCustomers,
    newCustomers,

    search,
    setSearch,

    page,
    setPage,
    pages,

    toggleStatus,
    resetPassword,
  } = useAdminCustomers()

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Customers</h1>

          <p>Manage wholesale customers</p>
        </div>

        <Button className="button--soft" onClick={reload} loading={loading}>
          Refresh
        </Button>
      </div>

      <CustomerStats
        totalCustomers={totalCustomers}
        activeCustomers={activeCustomers}
        deactivatedCustomers={deactivatedCustomers}
        newCustomers={newCustomers}
      />

      <CustomerToolbar search={search} setSearch={setSearch} onRefresh={reload} loading={loading} />

      {loading && <div className="admin-mt"><PageSkeleton rows={6} /></div>}

      {!loading && error && (
        <div className="admin-mt">
          <ErrorState title="Could not load customers" description={error} onRetry={reload} />
        </div>
      )}

      {!loading && !error && (
        <CustomerTable
          customers={customers}
          busyAction={busyAction}
          onToggleStatus={toggleStatus}
          onResetPassword={resetPassword}
        />
      )}

      {!loading && !error && pages > 1 && (
        <div className="admin-mt">
          <Pagination page={page} totalPages={pages} onChange={setPage} />
        </div>
      )}
    </div>
  )
}

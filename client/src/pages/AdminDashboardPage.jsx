import { PageSkeleton } from '../components/ui'

import { useDashboard } from '../hooks/admin/useDashboard'

import {
  DashboardStats,
  QuickActions,
  RecentOrders,
  LowStockProducts,
  RecentCustomers,
} from '../components/admin/dashboard/widgets'

export function AdminDashboardPage() {
  const { dashboard, isLoading } = useDashboard()

  if (isLoading) {
    return <PageSkeleton rows={8} />
  }

  return (
    <div className="admin-dashboard admin-fade">
      {/* ================= Stats ================= */}

      <DashboardStats dashboard={dashboard} />

      {/* ================= Quick Actions ================= */}

      <QuickActions />

      {/* ================= Orders / Inventory ================= */}

      <div className="admin-dashboard-grid">
        <RecentOrders orders={dashboard.recentOrders} />

        <LowStockProducts products={dashboard.lowStockProducts} />
      </div>

      {/* ================= Customers ================= */}

      <div className="admin-dashboard-grid">
        <RecentCustomers customers={dashboard.recentCustomers} />
      </div>
    </div>
  )
}

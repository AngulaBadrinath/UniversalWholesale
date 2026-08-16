import { FiBox, FiDollarSign, FiShoppingBag, FiUsers } from 'react-icons/fi'

import { StatCard, StatsGrid } from '..'

import { formatCurrency } from '../../../ui/Price'

export function DashboardStats({ dashboard }) {
  return (
    <StatsGrid>
      <StatCard
        title="Revenue"
        value={formatCurrency(dashboard.revenue)}
        subtitle={`${dashboard.deliveredOrders} delivered`}
        icon={FiDollarSign}
        color="green"
      />

      <StatCard
        title="Orders"
        value={dashboard.totalOrders}
        subtitle={`${dashboard.pendingOrders} pending`}
        icon={FiShoppingBag}
        color="blue"
      />

      <StatCard
        title="Products"
        value={dashboard.totalProducts}
        subtitle={`${dashboard.lowStockProducts.length} low stock`}
        icon={FiBox}
        color="orange"
      />

      <StatCard
        title="Customers"
        value={dashboard.totalCustomers}
        subtitle="Registered businesses"
        icon={FiUsers}
        color="purple"
      />
    </StatsGrid>
  )
}

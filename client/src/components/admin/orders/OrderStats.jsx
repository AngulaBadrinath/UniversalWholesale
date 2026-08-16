import { FiPackage, FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi'

import { StatCard, StatsGrid } from '../dashboard'

export function OrderStats({ totalOrders, pendingOrders, deliveredOrders, cancelledOrders }) {
  return (
    <StatsGrid>
      <StatCard title="Total Orders" value={totalOrders} icon={FiPackage} />

      <StatCard title="Pending" value={pendingOrders} icon={FiClock} />

      <StatCard title="Delivered" value={deliveredOrders} icon={FiCheckCircle} />

      <StatCard title="Cancelled" value={cancelledOrders} icon={FiXCircle} />
    </StatsGrid>
  )
}

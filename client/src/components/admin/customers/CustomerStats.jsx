import { FiUsers, FiUserCheck, FiUserX, FiUserPlus } from 'react-icons/fi'

import { StatCard, StatsGrid } from '../dashboard'

export function CustomerStats({
  totalCustomers,
  activeCustomers,
  deactivatedCustomers,
  newCustomers,
}) {
  return (
    <StatsGrid>
      <StatCard title="Customers" value={totalCustomers} icon={FiUsers} />

      <StatCard title="Active" value={activeCustomers} icon={FiUserCheck} />

      <StatCard title="Deactivated" value={deactivatedCustomers} icon={FiUserX} />

      <StatCard title="New (30 days)" value={newCustomers} icon={FiUserPlus} />
    </StatsGrid>
  )
}

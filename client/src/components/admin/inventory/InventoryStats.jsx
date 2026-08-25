import { FiPackage, FiAlertTriangle, FiXCircle, FiDollarSign } from 'react-icons/fi'

import { StatCard, StatsGrid } from '../dashboard'
import { formatCurrency } from '../../../utils/formatCurrency'

export function InventoryStats({ totalProducts, lowStock, outOfStock, inventoryValue }) {
  return (
    <StatsGrid>
      <StatCard title="Products" value={totalProducts} icon={FiPackage} />

      <StatCard title="Low Stock" value={lowStock} icon={FiAlertTriangle} />

      <StatCard title="Out of Stock" value={outOfStock} icon={FiXCircle} />

      <StatCard
        title="Inventory Value"
        value={formatCurrency(inventoryValue)}
        icon={FiDollarSign}
      />
    </StatsGrid>
  )
}

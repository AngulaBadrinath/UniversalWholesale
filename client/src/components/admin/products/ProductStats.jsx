import { FiAlertTriangle, FiBox, FiDollarSign, FiPackage } from 'react-icons/fi'

import { StatCard, StatsGrid } from '../dashboard'
import { formatCurrency, roundCurrency } from '../../../utils/formatCurrency'

export function ProductStats({ products }) {
  const totalProducts = products.length

  const activeProducts = products.filter((p) => p.isActive).length

  const lowStock = products.filter((p) => p.stock <= 10).length

  const inventoryValue = roundCurrency(
    products.reduce(
      (sum, product) => sum + (Number(product.stock) || 0) * (Number(product.sellingPrice) || 0),
      0,
    ),
  )

  return (
    <StatsGrid>
      <StatCard
        title="Products"
        value={totalProducts}
        subtitle={`${activeProducts} Active`}
        icon={FiPackage}
        color="green"
      />

      <StatCard
        title="Inventory Value"
        value={formatCurrency(inventoryValue)}
        subtitle="Current stock"
        icon={FiDollarSign}
        color="blue"
      />

      <StatCard
        title="Low Stock"
        value={lowStock}
        subtitle="Needs Restocking"
        icon={FiAlertTriangle}
        color="orange"
      />

      <StatCard
        title="Categories"
        value={new Set(products.map((p) => p.category)).size}
        subtitle="Available"
        icon={FiBox}
        color="purple"
      />
    </StatsGrid>
  )
}

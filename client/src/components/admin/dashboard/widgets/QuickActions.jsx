import { FiArchive, FiBox, FiLayers, FiSettings, FiShoppingBag, FiUsers } from 'react-icons/fi'

import { QuickAction, SectionCard } from '..'

const ACTIONS = [
  {
    title: 'Products',
    description: 'Manage products',
    icon: FiBox,
    to: '/admin/products',
  },
  {
    title: 'Orders',
    description: 'View all orders',
    icon: FiShoppingBag,
    to: '/admin/orders',
  },
  {
    title: 'Categories',
    description: 'Manage categories',
    icon: FiLayers,
    to: '/admin/categories',
  },
  {
    title: 'Customers',
    description: 'Customer accounts',
    icon: FiUsers,
    to: '/admin/customers',
  },
  {
    title: 'Inventory',
    description: 'Stock management',
    icon: FiArchive,
    to: '/admin/inventory',
  },
  {
    title: 'Settings',
    description: 'Application settings',
    icon: FiSettings,
    to: '/admin/settings',
  },
]

export function QuickActions() {
  return (
    <SectionCard title="Quick Actions">
      <div className="admin-actions-grid">
        {ACTIONS.map((action) => (
          <QuickAction key={action.title} {...action} />
        ))}
      </div>
    </SectionCard>
  )
}

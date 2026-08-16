import {
  FiGrid,
  FiShoppingBag,
  FiBox,
  FiLayers,
  FiUsers,
  FiArchive,
  FiSettings,
} from 'react-icons/fi'

export const adminNavigation = [
  {
    label: 'Dashboard',
    to: '/admin/dashboard',
    icon: FiGrid,
  },
  {
    label: 'Orders',
    to: '/admin/orders',
    icon: FiShoppingBag,
  },
  {
    label: 'Products',
    to: '/admin/products',
    icon: FiBox,
  },
  {
    label: 'Categories',
    to: '/admin/categories',
    icon: FiLayers,
  },
  {
    label: 'Customers',
    to: '/admin/customers',
    icon: FiUsers,
  },
  {
    label: 'Inventory',
    to: '/admin/inventory',
    icon: FiArchive,
  },
  {
    label: 'Settings',
    to: '/admin/settings',
    icon: FiSettings,
  },
]

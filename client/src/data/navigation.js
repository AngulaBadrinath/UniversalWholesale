import {
  FiHome,
  FiShoppingBag,
  FiGrid,
  FiPackage,
  FiUser,
  FiMapPin,
  FiHelpCircle,
  FiSettings,
} from 'react-icons/fi'

/* =========================
   Desktop Header Navigation
========================= */

export const primaryNavigation = [
  {
    label: 'Home',
    to: '/',
    icon: FiHome,
  },
  {
    label: 'Products',
    to: '/products',
    icon: FiShoppingBag,
  },
  {
    label: 'Categories',
    to: '/categories',
    icon: FiGrid,
  },
]

/* =========================
   Mobile Bottom Navigation
========================= */

export const mobileNavigation = [
  {
    label: 'Home',
    to: '/',
    icon: FiHome,
  },
  {
    label: 'Products',
    to: '/products',
    icon: FiShoppingBag,
  },
  {
    label: 'Cart',
    to: '/cart',
    icon: FiShoppingBag,
  },
  {
    label: 'Orders',
    to: '/orders',
    icon: FiPackage,
  },
  {
    label: 'Profile',
    to: '/profile',
    icon: FiUser,
  },
]

/* =========================
   User Dropdown Navigation
========================= */

export const userNavigation = [
  {
    label: 'My Profile',
    to: '/profile',
    icon: FiUser,
  },
  {
    label: 'Order History',
    to: '/orders',
    icon: FiPackage,
  },
  {
    label: 'Saved Addresses',
    to: '/addresses',
    icon: FiMapPin,
  },
  {
    label: 'Help & Support',
    to: '/help',
    icon: FiHelpCircle,
  },
]

/* =========================
   Future Admin Navigation
========================= */

export const adminNavigation = [
  {
    label: 'Dashboard',
    to: '/admin/dashboard',
    icon: FiGrid,
  },
  {
    label: 'Orders',
    to: '/admin/orders',
    icon: FiPackage,
  },
  {
    label: 'Settings',
    to: '/admin/settings',
    icon: FiSettings,
  },
]

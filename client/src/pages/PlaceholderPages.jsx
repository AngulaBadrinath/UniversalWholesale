import { PlaceholderPage } from '../components/ui/PlaceholderPage'
import { BRAND } from '../config/brand'

const pageConfig = {
  account: {
    title: 'My account',
    description: 'Manage your profile, address, and orders from one place.',
  },
  help: {
    title: 'Help centre',
    description: 'Answers to common questions about ordering and delivery.',
  },
  login: {
    title: 'Sign in',
    description: 'Sign in to continue to your account.',
  },
  signup: {
    title: 'Create account',
    description: `Join ${BRAND.name} to place wholesale orders and track them easily.`,
  },
  products: {
    title: 'Products',
    description: 'Browse our full range of wholesale products.',
  },
  categories: {
    title: 'Categories',
    description: 'Shop by category — snacks, beverages, dairy, and more.',
  },
  profile: {
    title: 'My profile',
    description: 'Manage your personal information and preferences.',
  },
  adminDashboard: {
    title: 'Admin — Dashboard',
    description: 'Overview of sales, orders, and inventory.',
  },
  adminOrders: {
    title: 'Admin — Orders',
    description: 'Manage customer orders and update order status.',
  },
  adminOrderDetail: {
    title: 'Admin — Order detail',
    description: 'View full order details and update status.',
  },
  adminProducts: {
    title: 'Admin — Products',
    description: 'Add, edit, and manage your product catalog.',
  },
  adminCategories: {
    title: 'Admin — Categories',
    description: 'Manage wholesale product categories.',
  },
  adminCustomers: {
    title: 'Admin — Customers',
    description: 'View and manage your retail customer accounts.',
  },
  adminInventory: {
    title: 'Admin — Inventory',
    description: 'Track stock levels and low-stock alerts.',
  },
  adminReports: {
    title: 'Admin — Reports',
    description: 'Sales and performance reports.',
  },
  adminSettings: {
    title: 'Admin — Settings',
    description: 'Configure business settings and preferences.',
  },
}

export function AccountPage() {
  return <PlaceholderPage {...pageConfig.account} />
}

export function HelpPage() {
  return <PlaceholderPage {...pageConfig.help} />
}

export function LoginPage() {
  return <PlaceholderPage {...pageConfig.login} />
}

export function SignupPage() {
  return <PlaceholderPage {...pageConfig.signup} />
}

export function ProductsPage() {
  return <PlaceholderPage {...pageConfig.products} />
}

export function CategoriesPage() {
  return <PlaceholderPage {...pageConfig.categories} />
}

export function ProfilePage() {
  return <PlaceholderPage {...pageConfig.profile} />
}

export function AdminDashboardPage() {
  return <PlaceholderPage {...pageConfig.adminDashboard} />
}

export function AdminOrdersPage() {
  return <PlaceholderPage {...pageConfig.adminOrders} />
}

export function AdminOrderDetailPage() {
  return <PlaceholderPage {...pageConfig.adminOrderDetail} />
}

export function AdminProductsPage() {
  return <PlaceholderPage {...pageConfig.adminProducts} />
}

export function AdminCategoriesPage() {
  return <PlaceholderPage {...pageConfig.adminCategories} />
}

export function AdminCustomersPage() {
  return <PlaceholderPage {...pageConfig.adminCustomers} />
}

export function AdminInventoryPage() {
  return <PlaceholderPage {...pageConfig.adminInventory} />
}

export function AdminReportsPage() {
  return <PlaceholderPage {...pageConfig.adminReports} />
}

export function AdminSettingsPage() {
  return <PlaceholderPage {...pageConfig.adminSettings} />
}
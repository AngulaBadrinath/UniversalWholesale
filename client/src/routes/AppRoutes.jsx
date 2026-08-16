import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

import { AdminLayout } from '../layouts/AdminLayout'
import { AppLayout } from '../layouts/AppLayout'
import { AuthLayout } from '../layouts/AuthLayout'

import AdminProtectedRoute from '../admin/routes/AdminProtectedRoute'
import AdminLoginPage from '../admin/pages/AdminLoginPage'

import { PageSkeleton } from '../components/ui/AsyncStates'

import { ProtectedRoute } from './ProtectedRoute'
import { GuestRoute } from './GuestRoute'

// =========================
// Customer Pages
// =========================

const HomePage = lazy(() =>
  import('../pages/HomePage').then((m) => ({
    default: m.HomePage,
  })),
)

const NotFoundPage = lazy(() =>
  import('../pages/NotFoundPage').then((m) => ({
    default: m.NotFoundPage,
  })),
)

const CartPage = lazy(() =>
  import('../pages/CartPage').then((m) => ({
    default: m.CartPage,
  })),
)

const CheckoutPage = lazy(() =>
  import('../pages/CheckoutPage').then((m) => ({
    default: m.CheckoutPage,
  })),
)

const OrderSuccessPage = lazy(() =>
  import('../pages/OrderSuccessPage').then((m) => ({
    default: m.OrderSuccessPage,
  })),
)

const AccountPage = lazy(() =>
  import('../pages/PlaceholderPages').then((m) => ({
    default: m.AccountPage,
  })),
)

const HelpPage = lazy(() =>
  import('../pages/PlaceholderPages').then((m) => ({
    default: m.HelpPage,
  })),
)

const LoginPage = lazy(() =>
  import('../pages/LoginPage').then((m) => ({
    default: m.LoginPage,
  })),
)

const SignupPage = lazy(() =>
  import('../pages/SignupPage').then((m) => ({
    default: m.SignupPage,
  })),
)

const ForgotPasswordPage = lazy(() =>
  import('../pages/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  })),
)

const ResetPasswordPage = lazy(() =>
  import('../pages/ResetPasswordPage').then((m) => ({
    default: m.ResetPasswordPage,
  })),
)

const ProductsPage = lazy(() =>
  import('../pages/ProductsPage').then((m) => ({
    default: m.ProductsPage,
  })),
)

const ProductDetailPage = lazy(() =>
  import('../pages/ProductDetailPage').then((m) => ({
    default: m.ProductDetailPage,
  })),
)

const CategoriesPage = lazy(() =>
  import('../pages/CategoriesPage').then((m) => ({
    default: m.CategoriesPage,
  })),
)

const ProfilePage = lazy(() =>
  import('../pages/ProfilePage').then((m) => ({
    default: m.ProfilePage,
  })),
)

const OrdersPage = lazy(() =>
  import('../pages/OrdersPage').then((m) => ({
    default: m.OrdersPage,
  })),
)

const OrderDetailPage = lazy(() =>
  import('../pages/OrderDetailPage').then((m) => ({
    default: m.OrderDetailPage,
  })),
)

const AddressesPage = lazy(() =>
  import('../pages/AddressesPage').then((m) => ({
    default: m.AddressesPage,
  })),
)

const SecurityPage = lazy(() =>
  import('../pages/SecurityPage').then((m) => ({
    default: m.SecurityPage,
  })),
)

// =========================
// Admin Pages
// =========================

const AdminDashboardPage = lazy(() =>
  import('../pages/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  })),
)

const AdminOrdersPage = lazy(() =>
  import('../pages/AdminOrdersPage').then((m) => ({
    default: m.AdminOrdersPage,
  })),
)

const AdminOrderDetailPage = lazy(() =>
  import('../pages/AdminOrderDetailPage').then((m) => ({
    default: m.AdminOrderDetailPage,
  })),
)

const AdminProductsPage = lazy(() =>
  import('../pages/AdminProductsPage').then((m) => ({
    default: m.AdminProductsPage,
  })),
)

const AdminCategoriesPage = lazy(() =>
  import('../pages/AdminCategoriesPage').then((m) => ({
    default: m.AdminCategoriesPage,
  })),
)

const AdminCustomersPage = lazy(() =>
  import('../pages/AdminCustomersPage').then((m) => ({
    default: m.AdminCustomersPage,
  })),
)

const AdminCustomerDetailPage = lazy(() =>
  import('../pages/AdminCustomerDetailPage').then((m) => ({
    default: m.AdminCustomerDetailPage,
  })),
)

const AdminInventoryPage = lazy(() =>
  import('../pages/AdminInventoryPage').then((m) => ({
    default: m.AdminInventoryPage,
  })),
)

const AdminSettingsPage = lazy(() =>
  import('../pages/AdminSettingsPage').then((m) => ({
    default: m.AdminSettingsPage,
  })),
)

function withSuspense(children) {
  return <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
}

export function AppRoutes() {
  return (
    <Routes>
      {/* =========================
          Customer Routes
      ========================= */}

      <Route element={<AppLayout />}>
        {/* Public */}

        <Route index element={withSuspense(<HomePage />)} />

        <Route path="products" element={withSuspense(<ProductsPage />)} />

        <Route path="products/:id" element={withSuspense(<ProductDetailPage />)} />

        <Route path="categories" element={withSuspense(<CategoriesPage />)} />

        <Route path="cart" element={withSuspense(<CartPage />)} />

        <Route path="help" element={withSuspense(<HelpPage />)} />

        {/* Protected */}

        <Route element={<ProtectedRoute />}>
          <Route path="checkout" element={withSuspense(<CheckoutPage />)} />

          <Route path="order-success" element={withSuspense(<OrderSuccessPage />)} />

          <Route path="account" element={withSuspense(<AccountPage />)} />

          <Route path="profile" element={withSuspense(<ProfilePage />)} />

          <Route path="orders" element={withSuspense(<OrdersPage />)} />

          <Route path="orders/:id" element={withSuspense(<OrderDetailPage />)} />

          <Route path="addresses" element={withSuspense(<AddressesPage />)} />

          <Route path="security" element={withSuspense(<SecurityPage />)} />
        </Route>

        <Route path="*" element={withSuspense(<NotFoundPage />)} />
      </Route>

      {/* =========================
          Authentication
      ========================= */}

      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="login" element={withSuspense(<LoginPage />)} />

          <Route path="signup" element={withSuspense(<SignupPage />)} />

          <Route path="forgot-password" element={withSuspense(<ForgotPasswordPage />)} />

          <Route path="reset-password" element={withSuspense(<ResetPasswordPage />)} />
        </Route>
      </Route>

      {/* =========================
          Admin
      ========================= */}

      <Route path="admin/login" element={<AdminLoginPage />} />

      <Route element={<AdminProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="admin" element={<Navigate to="/admin/dashboard" replace />} />

          <Route path="admin/dashboard" element={withSuspense(<AdminDashboardPage />)} />

          <Route path="admin/orders" element={withSuspense(<AdminOrdersPage />)} />

          <Route path="admin/orders/:id" element={withSuspense(<AdminOrderDetailPage />)} />

          <Route path="admin/products" element={withSuspense(<AdminProductsPage />)} />

          <Route path="admin/categories" element={withSuspense(<AdminCategoriesPage />)} />

          <Route path="admin/customers" element={withSuspense(<AdminCustomersPage />)} />

          <Route path="admin/customers/:id" element={withSuspense(<AdminCustomerDetailPage />)} />

          <Route path="admin/inventory" element={withSuspense(<AdminInventoryPage />)} />

          <Route path="admin/settings" element={withSuspense(<AdminSettingsPage />)} />
        </Route>
      </Route>
    </Routes>
  )
}

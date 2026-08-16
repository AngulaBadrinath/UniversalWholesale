import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAdminAuthStore } from '../stores/useAdminAuthStore'

export default function AdminProtectedRoute() {
  const admin = useAdminAuthStore((state) => state.admin)
  const initializing = useAdminAuthStore((state) => state.initializing)

  const location = useLocation()

  if (initializing) {
    return null
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

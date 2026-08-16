import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { PageSkeleton } from '../components/ui/AsyncStates'
import { useAuth } from '../hooks'
import { tokenStorage } from '../services/tokenStorage'

export function ProtectedRoute() {
  const { user, isLoading } = useAuth()

  const location = useLocation()

  if (isLoading) {
    return <PageSkeleton />
  }

  const hasToken = Boolean(tokenStorage.getAccessToken())

  if (!user || !hasToken) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

import { Navigate, Outlet } from 'react-router-dom'
import { PageSkeleton } from '../components/ui/AsyncStates'
import { useAuth } from '../hooks'

export function GuestRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <PageSkeleton />
  }

  if (user) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

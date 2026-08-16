import { BrowserRouter, useNavigate } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Toaster, toast } from 'react-hot-toast'
import { AUTH_EVENTS } from './constants/events'
import { useAuthStore } from './stores/useAuthStore'
import { useAdminAuthStore } from './admin/stores/useAdminAuthStore'
import { AppErrorBoundary } from './components/feedback/AppErrorBoundary'
import { AppProviders } from './app/providers/AppProviders'
import { AppRoutes } from './routes/AppRoutes'

function CustomerUnauthorizedHandler() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const handled = useRef(false)

  useEffect(() => {
    const handler = () => {
      if (handled.current) return
      handled.current = true
      // Clear auth tokens + user/profile state, then wipe the React Query cache
      // so pending/stale queries (e.g. Orders) do not linger, refetch, or
      // re-trigger 401s after logout.
      useAuthStore.getState().clearAuth()
      queryClient.clear()
      toast.error('Session expired. Please log in again.')
      navigate('/login', { replace: true })
    }

    window.addEventListener(AUTH_EVENTS.CUSTOMER_UNAUTHORIZED, handler)
    return () => window.removeEventListener(AUTH_EVENTS.CUSTOMER_UNAUTHORIZED, handler)
  }, [navigate, queryClient])

  return null
}

function AdminUnauthorizedHandler() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const handled = useRef(false)

  useEffect(() => {
    const handler = () => {
      if (handled.current) return
      handled.current = true
      useAdminAuthStore.getState().logout()
      queryClient.clear()
      toast.error('Session expired. Please log in again.')
      navigate('/admin/login', { replace: true })
    }

    window.addEventListener(AUTH_EVENTS.ADMIN_UNAUTHORIZED, handler)
    return () => window.removeEventListener(AUTH_EVENTS.ADMIN_UNAUTHORIZED, handler)
  }, [navigate, queryClient])

  return null
}

export default function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <AppProviders>
          <CustomerUnauthorizedHandler />
          <AdminUnauthorizedHandler />
          <AppRoutes />
          <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
        </AppProviders>
      </BrowserRouter>
    </AppErrorBoundary>
  )
}

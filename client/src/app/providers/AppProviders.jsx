import { useEffect, useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAppStore } from '../../stores/useAppStore'
import { useAuthStore } from '../../stores/useAuthStore'
import { useAdminAuthStore } from '../../admin/stores/useAdminAuthStore'
import { useSettingsStore } from '../../stores/useSettingsStore'
import { setupInterceptors } from '../../services/api'

function ThemeSynchronizer({ children }) {
  const theme = useAppStore((state) => state.theme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return children
}

function AuthSessionHandler() {
  const initialize = useAuthStore((state) => state.initialize)

  useEffect(() => {
    const unsubscribe = initialize()

    return unsubscribe
  }, [initialize])

  return null
}

function AdminSessionHandler() {
  const initialize = useAdminAuthStore((state) => state.initialize)

  useEffect(() => {
    initialize()
  }, [initialize])

  return null
}

function SettingsLoader() {
  const load = useSettingsStore((state) => state.load)

  useEffect(() => {
    load()
  }, [load])

  return null
}

const AUTH_ERROR_CODES = new Set([401, 403, 419, 440])

function queryRetry(failureCount, error) {
  const status = error?.response?.status ?? error?.status

  if (AUTH_ERROR_CODES.has(status)) {
    return false
  }

  return failureCount < 1
}

export function AppProviders({ children }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: queryRetry,
            refetchOnWindowFocus: false,
            staleTime: 60_000,
          },
        },
      }),
  )

  useEffect(() => {
    setupInterceptors()
  }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeSynchronizer>{children}</ThemeSynchronizer>
      <AuthSessionHandler />
      <AdminSessionHandler />
      <SettingsLoader />
    </QueryClientProvider>
  )
}

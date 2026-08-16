import { useAuthStore } from '../stores/useAuthStore'

export function useAuth() {
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isLoading = useAuthStore((state) => state.isLoading)
  const error = useAuthStore((state) => state.error)

  const login = useAuthStore((state) => state.login)
  const signup = useAuthStore((state) => state.signup)
  const logout = useAuthStore((state) => state.logout)
  const forgotPassword = useAuthStore((state) => state.forgotPassword)
  const loginWithGoogle = useAuthStore((state) => state.loginWithGoogle)
  const clearError = useAuthStore((state) => state.clearError)

  return {
    user,
    isAuthenticated,
    isLoading,
    error,

    login,
    signup,
    logout,
    forgotPassword,
    loginWithGoogle,
    clearError,
  }
}

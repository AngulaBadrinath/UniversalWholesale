import { useAuth } from './useAuth'
import { useAuthStore } from '../stores/useAuthStore'

export function useProfile() {
  const { user, logout, isLoading } = useAuth()

  const profile = useAuthStore((state) => state.profile)
  const profileLoading = useAuthStore((state) => state.profileLoading)
  const loadProfile = useAuthStore((state) => state.loadProfile)
  const updateProfile = useAuthStore((state) => state.updateProfile)

  return {
    user,
    logout,
    isLoading,
    profile,
    profileLoading,
    loadProfile,
    updateProfile,
  }
}

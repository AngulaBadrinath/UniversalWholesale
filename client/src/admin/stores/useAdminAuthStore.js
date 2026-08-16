import { create } from 'zustand'

import { authApi } from '../../services/api/auth.api'
import { tokenStorage } from '../../services/tokenStorage'
import { resetAuthState } from '../../services/api'
import { ROLES } from '../../constants/roles'

const SESSION_KEY = 'universal-wholesale-admin-session'

function loadPersistedSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function persistSession(session) {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

function clearPersistedSession() {
  window.localStorage.removeItem(SESSION_KEY)
}

export const useAdminAuthStore = create((set) => ({
  admin: null,
  accessToken: null,
  refreshToken: null,
  loading: false,
  initializing: true,
  error: null,

  // =========================
  // Session persistence
  // =========================
  initialize: () => {
    const session = loadPersistedSession()

    if (session?.admin && session.accessToken) {
      tokenStorage.setAccessToken(session.accessToken)
      if (session.refreshToken) tokenStorage.setRefreshToken(session.refreshToken)

      set({
        admin: session.admin,
        accessToken: session.accessToken,
        refreshToken: session.refreshToken ?? null,
        initializing: false,
      })
    } else {
      set({ initializing: false })
    }
  },

  // =========================
  // Single admin JWT login
  // =========================
  login: async (email, password) => {
    set({ loading: true, error: null })

    try {
      const { data } = await authApi.login({ email, password })

      const { user, accessToken, refreshToken } = data.data

      // Single admin — seeded admin credentials only
      if (!user || user.role !== ROLES.ADMIN) {
        throw new Error('Unauthorized admin')
      }

      resetAuthState()

      tokenStorage.setAccessToken(accessToken)
      tokenStorage.setRefreshToken(refreshToken)

      const session = { admin: user, accessToken, refreshToken }
      persistSession(session)

      set({ admin: user, accessToken, refreshToken, loading: false })

      return user
    } catch (err) {
      set({
        error: err.message,
        loading: false,
      })

      throw err
    }
  },

  // =========================
  // Logout
  // =========================
  logout: async () => {
    try {
      await authApi.logout()
    } catch {
      // Even if the backend call fails we clear the local session
    }

    tokenStorage.clearTokens()
    clearPersistedSession()

    set({
      admin: null,
      accessToken: null,
      refreshToken: null,
      loading: false,
      error: null,
    })
  },

  // =========================
  // Clear errors
  // =========================
  clearError: () => {
    set({ error: null })
  },
}))

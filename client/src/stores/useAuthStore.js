import { create } from 'zustand'
import { authService } from '../services/auth/authService'
import { authApi } from '../services/api/auth.api'
import { usersApi } from '../services/api/users.api'
import { tokenStorage } from '../services/tokenStorage'
import { resetAuthState } from '../services/api'
import { auth } from '../firebase/firebase'
import { onAuthStateChanged } from 'firebase/auth'

export const useAuthStore = create((set, get) => ({
  // =========================
  // State
  // =========================
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
  accessToken: null,
  refreshToken: null,
  profile: null,
  profileLoading: false,

  // =========================
  // Initialize Firebase Auth
  // =========================
  initialize: () => {
    const accessToken = tokenStorage.getAccessToken()
    const refreshToken = tokenStorage.getRefreshToken()

    return onAuthStateChanged(auth, (user) => {
      set((state) => {
        if (user) {
          return {
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
            accessToken: accessToken || state.accessToken,
            refreshToken: refreshToken || state.refreshToken,
          }
        }
        return {
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
          accessToken: null,
          refreshToken: null,
        }
      })
    })
  },

  // =========================
  // Email Login
  // =========================
  login: async (email, password) => {
    set({
      isLoading: true,
      error: null,
    })

    try {
      let credentialUser = null
      try {
        const credential = await authService.login(email, password)
        credentialUser = credential?.user || null
      } catch {
        // Firebase login optional/demo fallback — proceed with backend JWT login
      }

      const { data } = await authApi.login({ email, password })
      const { user: mongoUser, accessToken: jwtToken, refreshToken: jwtRefresh } = data.data

      tokenStorage.setAccessToken(jwtToken)
      if (jwtRefresh) tokenStorage.setRefreshToken(jwtRefresh)

      resetAuthState()

      set({
        user: credentialUser || mongoUser,
        accessToken: jwtToken,
        refreshToken: jwtRefresh,
        isAuthenticated: true,
        isLoading: false,
      })

      // Load MongoDB profile as the single source of truth
      const profile = await get().loadProfile()

      return profile || mongoUser || credentialUser
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      })

      throw error
    }
  },

  // =========================
  // Email Signup
  // =========================
  signup: async (name, email, password, phone) => {
    set({
      isLoading: true,
      error: null,
    })

    const validPhone = phone && phone.trim() ? phone.trim() : '+919876543210'

    try {
      let credentialUser = null
      try {
        const credential = await authService.signup(name, email, password)
        credentialUser = credential?.user || null
      } catch {
        // Firebase signup optional/demo fallback — proceed with backend JWT signup
      }

      const { data } = await authApi.signup({
        name,
        email,
        password,
        phone: validPhone,
      })

      const { user: mongoUser, accessToken: jwtToken, refreshToken: jwtRefresh } = data.data

      tokenStorage.setAccessToken(jwtToken)
      if (jwtRefresh) tokenStorage.setRefreshToken(jwtRefresh)

      resetAuthState()

      set({
        user: credentialUser || mongoUser,
        accessToken: jwtToken,
        refreshToken: jwtRefresh,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      })

      // Load MongoDB profile as the single source of truth
      const profile = await get().loadProfile()

      return profile || mongoUser || credentialUser
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      })

      throw error
    }
  },

  // =========================
  // Google Login
  // =========================
  loginWithGoogle: async () => {
    set({
      isLoading: true,
      error: null,
    })

    try {
      const credential = await authService.loginWithGoogle()

      let jwtToken = null
      let jwtRefresh = null
      let mongoUser = null
      const defaultPhone = `+91${Math.floor(1000000000 + Math.random() * 9000000000)}`

      try {
        const { data } = await authApi.signup({
          name: credential.user.displayName || credential.user.email.split('@')[0],
          email: credential.user.email,
          password: credential.user.uid,
          phone: defaultPhone,
          provider: 'google',
        })
        jwtToken = data.data?.accessToken
        jwtRefresh = data.data?.refreshToken
        mongoUser = data.data?.user
      } catch {
        // User might already exist, try login
        try {
          const { data } = await authApi.login({
            email: credential.user.email,
            password: credential.user.uid,
          })
          jwtToken = data.data?.accessToken
          jwtRefresh = data.data?.refreshToken
          mongoUser = data.data?.user
        } catch {
          // No backend tokens available — continue with Firebase auth only
        }
      }

      if (jwtToken) {
        tokenStorage.setAccessToken(jwtToken)
        if (jwtRefresh) tokenStorage.setRefreshToken(jwtRefresh)
      }

      resetAuthState()

      set({
        user: credential.user || mongoUser,
        accessToken: jwtToken,
        refreshToken: jwtRefresh,
        isAuthenticated: true,
        isLoading: false,
      })

      // Load MongoDB profile as the single source of truth
      const profile = await get().loadProfile()

      return profile || mongoUser || credential.user
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      })

      throw error
    }
  },

  // =========================
  // Forgot Password
  // =========================
  forgotPassword: async (email) => {
    set({
      isLoading: true,
      error: null,
    })

    try {
      await authApi.forgotPassword(email)

      set({
        isLoading: false,
      })
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      })

      throw error
    }
  },

  // =========================
  // Logout
  // =========================
  logout: async () => {
    set({
      isLoading: true,
      error: null,
    })

    try {
      await authService.logout()

      try {
        await authApi.logout()
      } catch {
        // Best-effort backend logout; Firebase logout already succeeded.
      }
    } finally {
      tokenStorage.clearTokens()

      set({
        user: null,
        isAuthenticated: false,
        accessToken: null,
        refreshToken: null,
        isLoading: false,
        error: null,
      })
    }
  },

  // =========================
  // Clear Errors
  // =========================
  clearError: () => {
    set({
      error: null,
    })
  },
  // =========================
  clearAuth: () => {
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      profile: null,
      profileLoading: false,
      accessToken: null,
      refreshToken: null,
      error: null,
    })
    tokenStorage.clearTokens()
  },

  // =========================
  // Profile (Mongo backend user)
  // =========================
  // Do not fire getMe when there is no session token. Without this guard,
  // ProtectedRoute redirecting to /login leaves ProfilePage's effect in a
  // `!profile && !profileLoading` state and re-fetches until logout clears
  // state — producing a brief network storm / stuck skeleton.
  loadProfile: async () => {
    if (!useAuthStore.getState().accessToken) {
      return null
    }

    set({
      profileLoading: true,
    })

    try {
      const { data } = await authApi.getMe()

      set({
        profile: data.data?.user || null,
        profileLoading: false,
      })

      return data.data?.user || null
    } catch {
      set({
        profile: null,
        profileLoading: false,
      })

      return null
    }
  },

  updateProfile: async (payload) => {
    const { data } = await usersApi.updateProfile(payload)
    const updated = data.data?.user || null

    // MongoDB is the single source of truth.
    // Only sync displayName to the Firebase user object for avatar rendering.
    set((state) => {
      if (!updated) return { profile: null }

      const displayName =
        `${updated.firstName || ''} ${updated.lastName || ''}`.trim() ||
        updated.name ||
        state.user?.displayName

      const nextUser = state.user
        ? {
            ...state.user,
            displayName,
          }
        : state.user

      return { profile: updated, user: nextUser }
    })

    return updated
  },
}))

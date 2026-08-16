import { apiClient } from './axios'
import { tokenStorage } from '../tokenStorage'
import { authApi } from './auth.api'
import { useAuthStore } from '../../stores/useAuthStore'
import { useAdminAuthStore } from '../../admin/stores/useAdminAuthStore'
import { AUTH_EVENTS } from '../../constants/events'

export const UNAUTHORIZED_EVENT = AUTH_EVENTS.CUSTOMER_UNAUTHORIZED

function getAuthEventName(originalRequest) {
  const url = originalRequest?.url || ''
  if (url.includes('/admin/')) {
    return AUTH_EVENTS.ADMIN_UNAUTHORIZED
  }
  return AUTH_EVENTS.CUSTOMER_UNAUTHORIZED
}

/**
 * Auth-flow endpoints that must NOT participate in the 401 retry / refresh
 * dance. The single most important one is `/auth/refresh`: if its own 401
 * were queued it would deadlock the in-flight refreshPromise (the queued
 * retry waits on the very promise it is blocking). The others (login,
 * register, forgot, reset, verify, logout) should surface their own error
 * to the caller instead of triggering a global "session expired" logout.
 */
const AUTH_FLOW_URLS = [
  '/auth/refresh',
  '/auth/login',
  '/auth/register',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/verify-email',
]

function isAuthFlowUrl(url = '') {
  return AUTH_FLOW_URLS.some((segment) => url.includes(segment))
}

/**
 * Attaches the access token to every outgoing request.
 */
function requestInterceptor(config) {
  const token = tokenStorage.getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
}

/**
 * Refresh lock and queue to prevent multiple simultaneous refresh requests.
 */
let isRefreshing = false
let refreshPromise = null
const refreshQueue = []

/**
 * Global flag indicating logout is in progress.
 * Once set, no further refresh attempts or unauthorized events are allowed.
 */
let logoutInProgress = false

function processQueue(error, token = null) {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (token) {
      resolve(token)
    } else {
      reject(error)
    }
  })
  refreshQueue.length = 0
}

/**
 * Attempts a single token refresh on 401 responses before emitting unauthorized.
 * Only one refresh request executes at a time. All pending 401 requests wait
 * in a queue and are resumed after the refresh succeeds or fails.
 */
async function errorInterceptor(error) {
  const status = error.response?.status
  const originalRequest = error.config

  // Auth-flow requests (refresh/login/register/forgot/reset/verify/logout)
  // must never be retried or queued here. Notably, a 401 from `/auth/refresh`
  // (expired refresh token) would otherwise be queued behind the in-flight
  // refreshPromise that is awaiting it -> deadlock + stuck skeleton + no
  // logout dispatch. Rejecting immediately lets the single refreshPromise.catch
  // fire once, which dispatches exactly one unauthorized event and drains the
  // queue. Login/register 401s surface as their own errors instead of a
  // spurious global "session expired" logout.
  if (originalRequest?.url && isAuthFlowUrl(originalRequest.url)) {
    return Promise.reject({
      status,
      message:
        error.response?.data?.message ||
        error.message ||
        'Something went wrong. Please try again.',
      details: error.response?.data?.errors,
    })
  }

  if (status === 401 && originalRequest && !originalRequest._retry) {
    originalRequest._retry = true

    // If logout is already in progress, reject immediately
    if (logoutInProgress) {
      return Promise.reject({
        status: 401,
        message: 'Session expired. Please log in again.',
        details: error.response?.data?.errors,
      })
    }

    const refreshToken =
      tokenStorage.getRefreshToken() || useAuthStore.getState().refreshToken

    if (!refreshToken) {
      logoutInProgress = true
      window.dispatchEvent(new CustomEvent(getAuthEventName(originalRequest)))
      return Promise.reject({
        status: 401,
        message: 'Session expired. Please log in again.',
        details: error.response?.data?.errors,
      })
    }

    if (!isRefreshing) {
      isRefreshing = true
      refreshPromise = authApi
        .refreshToken(refreshToken)
        .then(({ data }) => {
          const { accessToken, refreshToken: newRefresh } = data.data
          tokenStorage.setAccessToken(accessToken)
          if (newRefresh) tokenStorage.setRefreshToken(newRefresh)
          useAuthStore.setState({ accessToken, refreshToken: newRefresh, isAuthenticated: true })
          useAdminAuthStore.setState({ accessToken, refreshToken: newRefresh })
          processQueue(null, accessToken)
          return accessToken
        })
        .catch((err) => {
          logoutInProgress = true
          window.dispatchEvent(new CustomEvent(getAuthEventName(originalRequest)))
          processQueue(err, null)
          return Promise.reject(err)
        })
        .finally(() => {
          isRefreshing = false
          refreshPromise = null
        })
    }

    return new Promise((resolve, reject) => {
      refreshQueue.push({ resolve, reject })
      refreshPromise.then(
        (token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          resolve(apiClient(originalRequest))
        },
        (err) => {
          reject({
            status: 401,
            message: err?.response?.data?.message || 'Session expired. Please log in again.',
            details: err?.response?.data?.errors,
          })
        },
      )
    })
  }

  if (status === 401) {
    return Promise.reject({
      status,
      message:
        error.response?.data?.message || error.message || 'Something went wrong. Please try again.',
      details: error.response?.data?.errors,
    })
  }

  return Promise.reject({
    status,
    message:
      error.response?.data?.message || error.message || 'Something went wrong. Please try again.',
    details: error.response?.data?.errors,
  })
}

let interceptorsInitialized = false

export function setupInterceptors() {
  if (interceptorsInitialized) return
  apiClient.interceptors.request.use(requestInterceptor)
  apiClient.interceptors.response.use((response) => response, errorInterceptor)
  interceptorsInitialized = true
}

/**
 * Reset logout flag. Called after successful login.
 */
export function resetAuthState() {
  logoutInProgress = false
  isRefreshing = false
  refreshPromise = null
  refreshQueue.length = 0
}

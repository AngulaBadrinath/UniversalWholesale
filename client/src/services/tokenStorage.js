const ACCESS_TOKEN_KEY = 'universal-wholesale-access-token'
const REFRESH_TOKEN_KEY = 'universal-wholesale-refresh-token'

export const tokenStorage = Object.freeze({
  getAccessToken: () => window.localStorage.getItem(ACCESS_TOKEN_KEY),
  setAccessToken: (token) => window.localStorage.setItem(ACCESS_TOKEN_KEY, token),

  getRefreshToken: () => window.localStorage.getItem(REFRESH_TOKEN_KEY),
  setRefreshToken: (token) => window.localStorage.setItem(REFRESH_TOKEN_KEY, token),

  clearTokens: () => {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY)
    window.localStorage.removeItem(REFRESH_TOKEN_KEY)
  },
})
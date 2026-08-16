import { AUTH_ROUTES } from '../constants/authRoutes'

export function getRedirectPath(user) {
  if (!user) {
    return AUTH_ROUTES.LOGIN
  }

  if (user.role === 'ADMIN') {
    return AUTH_ROUTES.ADMIN
  }

  return AUTH_ROUTES.HOME
}

import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../stores/useAuthStore'

export function useLogin() {
  const navigate = useNavigate()
  const location = useLocation()

  const login = useAuthStore((state) => state.login)
  const loginWithGoogle = useAuthStore((state) => state.loginWithGoogle)

  const from = location.state?.from?.pathname || '/'

  async function signIn(email, password) {
    await login(email, password)
    navigate(from, { replace: true })
  }

  async function signInGoogle() {
    await loginWithGoogle()
    navigate(from, { replace: true })
  }

  return {
    signIn,
    signInGoogle,
  }
}

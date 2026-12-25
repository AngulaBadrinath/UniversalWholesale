import { Link, useNavigate, useLocation } from 'react-router-dom'

import { useLoginForm, useAuth } from '../hooks'

import {
  AuthLayout,
  AuthCard,
  AuthHeader,
  AuthInput,
  PasswordInput,
  AuthDivider,
  GoogleButton,
  AuthFooter,
} from '../components/auth'

import { Button } from '../components/ui/Button'

import { AUTH_ROUTES } from '../constants/authRoutes'
import { BRAND } from '../config/brand'
import { getFirebaseErrorMessage } from '../utils/firebaseErrors'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const { login, loginWithGoogle, isLoading, clearError } = useAuth()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useLoginForm()

  const from = typeof location.state?.from === 'string'
    ? location.state.from
    : location.state?.from?.pathname || AUTH_ROUTES.HOME

  async function onSubmit(data) {
    try {
      clearError()

      await login(data.email, data.password)

      navigate(from)
    } catch (error) {
      alert(getFirebaseErrorMessage(error))
    }
  }

  async function handleGoogleLogin() {
    try {
      clearError()

      await loginWithGoogle()

      navigate(from)
    } catch (error) {
      alert(getFirebaseErrorMessage(error))
    }
  }

  return (
    <AuthLayout>
      <AuthCard>
        <AuthHeader title="Welcome Back" subtitle={`Sign in to your ${BRAND.name} account`} />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <AuthInput
            label="Email Address"
            type="email"
            placeholder="Enter your email"
            error={errors.email?.message}
            {...register('email')}
          />

          <PasswordInput
            label="Password"
            placeholder="Enter your password"
            error={errors.password?.message}
            {...register('password')}
          />

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="rounded" />
              Remember Me
            </label>

            <Link
              to={AUTH_ROUTES.FORGOT_PASSWORD}
              className="text-sm text-green-600 hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          <Button type="submit" loading={isLoading} className="w-full">
            Sign In
          </Button>
        </form>

        <AuthDivider />

        <GoogleButton loading={isLoading} onClick={handleGoogleLogin} />

        <AuthFooter
          text="Don't have an account?"
          linkText="Create Account"
          to={AUTH_ROUTES.SIGNUP}
        />
      </AuthCard>
    </AuthLayout>
  )
}

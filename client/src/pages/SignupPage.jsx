import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Controller } from 'react-hook-form'

import { useSignupForm, useAuth } from '../hooks'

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
import { USPhoneInput } from '../components/ui/USPhoneInput'

import { AUTH_ROUTES } from '../constants/authRoutes'
import { BRAND } from '../config/brand'
import { getFirebaseErrorMessage } from '../utils/firebaseErrors'

export function SignupPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const { signup, loginWithGoogle, isLoading, clearError } = useAuth()

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useSignupForm()

  const from = typeof location.state?.from === 'string'
    ? location.state.from
    : location.state?.from?.pathname || AUTH_ROUTES.HOME

  async function onSubmit(data) {
    try {
      clearError()

      await signup(data.name, data.email, data.password, data.phone)

      alert('Account created successfully!\n\nA verification email has been sent to your inbox.')

      navigate(from)
    } catch (error) {
      alert(getFirebaseErrorMessage(error))
    }
  }

  async function handleGoogleSignup() {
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
        <AuthHeader title="Create Account" subtitle={`Create your ${BRAND.name} account`} />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <AuthInput
            label="Full Name"
            placeholder="Enter your full name"
            error={errors.name?.message}
            {...register('name')}
          />

          <AuthInput
            label="Email Address"
            type="email"
            placeholder="Enter your email"
            error={errors.email?.message}
            {...register('email')}
          />

          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <USPhoneInput
                label="Phone Number"
                placeholder="(555) 000-0000"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={errors.phone?.message}
              />
            )}
          />

          <PasswordInput
            label="Password"
            placeholder="Create a password"
            error={errors.password?.message}
            {...register('password')}
          />

          <PasswordInput
            label="Confirm Password"
            placeholder="Confirm your password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1" {...register('acceptTerms')} />

            <span>
              I agree to the{' '}
              <Link to="/terms" className="text-green-600 hover:underline">
                Terms
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="text-green-600 hover:underline">
                Privacy Policy
              </Link>
            </span>
          </label>

          {errors.acceptTerms && (
            <p className="text-sm text-red-500">{errors.acceptTerms.message}</p>
          )}

          <Button type="submit" loading={isLoading} className="w-full">
            Create Account
          </Button>
        </form>

        <AuthDivider />

        <GoogleButton loading={isLoading} onClick={handleGoogleSignup} />

        <AuthFooter text="Already have an account?" linkText="Sign In" to={AUTH_ROUTES.LOGIN} />
      </AuthCard>
    </AuthLayout>
  )
}

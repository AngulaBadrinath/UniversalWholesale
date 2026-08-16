import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FiCheckCircle, FiAlertCircle } from 'react-icons/fi'

import { authApi } from '../services/api'
import { PasswordInput } from '../components/auth'
import { Button } from '../components/ui/Button'
import '../styles/pages/auth.css'

const PASSWORD_POLICY = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}$/

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!token) {
      setApiError('Invalid or expired reset link.')
    }
  }, [token])

  function validate() {
    const next = {}

    if (!password) next.password = 'New password is required'
    else if (!PASSWORD_POLICY.test(password)) {
      next.password = 'At least 8 characters with uppercase, lowercase and a number'
    }

    if (!confirmPassword) next.confirmPassword = 'Please confirm your new password'
    else if (password !== confirmPassword) next.confirmPassword = 'Passwords do not match'

    return next
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    setApiError('')

    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    try {
      await authApi.resetPassword(token, password)

      setIsSuccess(true)
    } catch (err) {
      setApiError(err.message || 'Unable to reset password. The link may have expired.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!token) {
    return (
      <div className="auth-page">
        <div className="shell auth-page__inner">
          <div className="auth-card">
            <div className="auth-card__icon auth-card__icon--error">
              <FiAlertCircle />
            </div>
            <h1>Invalid Link</h1>
            <p className="auth-card__subtitle">
              This password reset link is invalid or has expired.
            </p>
            <Link to="/forgot-password" className="button button--primary button--full">
              Request New Link
            </Link>
            <p className="auth-card__footer">
              <Link to="/login">← Back to sign in</Link>
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (isSuccess) {
    return (
      <div className="auth-page">
        <div className="shell auth-page__inner">
          <div className="auth-card">
            <div className="auth-card__icon auth-card__icon--success">
              <FiCheckCircle />
            </div>
            <h1>Password Reset Complete</h1>
            <p className="auth-card__subtitle">
              Your password has been reset successfully. You can now sign in with your new password.
            </p>
            <Link to="/login" className="button button--primary button--full">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <div className="shell auth-page__inner">
        <div className="auth-card">
          <p className="eyebrow">RESET PASSWORD</p>
          <h1>Choose a new password</h1>
          <p className="auth-card__subtitle">
            Enter your new password below. Make sure it is strong and secure.
          </p>

          {apiError && (
            <div className="alert alert--error" role="alert">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <PasswordInput
              label="New Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              placeholder="Enter a new password"
            />
            <PasswordInput
              label="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
              placeholder="Confirm your new password"
            />
            <Button className="button--primary button--full" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Resetting…' : 'Reset Password'}
            </Button>
          </form>

          <p className="auth-card__footer">
            <Link to="/login">← Back to sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

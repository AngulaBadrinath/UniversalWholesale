import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiCheckCircle, FiAlertCircle } from 'react-icons/fi'

import { AuthLayout, AuthCard, AuthHeader } from '../components/auth'
import { authApi } from '../services/api'
import { PasswordInput } from '../components/auth'
import { Button } from '../components/ui/Button'
import '../styles/pages/auth.css'

export function ForgotPasswordPage() {
  const [form, setForm] = useState({ email: '' })
  const [validation, setValidation] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [apiMessage, setApiMessage] = useState('')
  const [apiError, setApiError] = useState('')
  const [isGoogleUser, setIsGoogleUser] = useState(false)

  useEffect(() => {
    setApiError('')
    setApiMessage('')
    setIsGoogleUser(false)
  }, [form.email])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errors = {}
    if (!form.email) {
      errors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      errors.email = 'Enter a valid email address'
    }
    setValidation(errors)
    setApiError('')
    setApiMessage('')
    if (Object.keys(errors).length > 0) return

    setIsSubmitting(true)
    try {
      const { data } = await authApi.forgotPassword(form.email)

      if (data.provider === 'google') {
        setIsGoogleUser(true)
      } else if (data.success) {
        setApiMessage(data.message || 'If an account with that email exists, password reset instructions have been sent.')
      }
    } catch (err) {
      setApiError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setValidation((prev) => ({ ...prev, [e.target.name]: undefined }))
  }

  return (
    <AuthLayout>
      <AuthCard>
        <AuthHeader
          eyebrow="RESET PASSWORD"
          title="Forgot your password?"
          subtitle="Enter your email address and we'll send you a link to reset your password."
        />

        {apiError && (
          <div className="auth-alert auth-alert--error" role="alert">
            <FiAlertCircle aria-hidden="true" />
            <span>{apiError}</span>
          </div>
        )}

        {isGoogleUser && (
          <div className="auth-alert auth-alert--info" role="status">
            <FiCheckCircle aria-hidden="true" />
            <span>This account uses Google Sign-In. Please continue signing in with Google.</span>
          </div>
        )}

        {apiMessage && !isGoogleUser && (
          <div className="auth-alert auth-alert--success" role="status">
            <FiCheckCircle aria-hidden="true" />
            <span>{apiMessage}</span>
          </div>
        )}

        {!apiMessage && !isGoogleUser && (
          <form onSubmit={handleSubmit} noValidate className="auth-form">
            <PasswordInput
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              error={validation.email}
              placeholder="you@example.com"
            />
            <Button className="button--primary button--full" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Sending…' : 'Send reset link'} <FiArrowRight aria-hidden="true" />
            </Button>
          </form>
        )}

        <p className="auth-card__footer">
          <Link to="/login">← Back to sign in</Link>
        </p>
      </AuthCard>
    </AuthLayout>
  )
}

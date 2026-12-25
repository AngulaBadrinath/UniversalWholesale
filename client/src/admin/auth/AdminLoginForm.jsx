import { useState } from 'react'
import { FiLock, FiMail } from 'react-icons/fi'
import { useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'

import { useAdminAuthStore } from '../stores/useAdminAuthStore'
import { BRAND } from '../../config/brand'

export default function AdminLoginForm() {
  const navigate = useNavigate()
  const location = useLocation()

  const { login, loading } = useAdminAuthStore()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const from = typeof location.state?.from === 'string'
    ? location.state.from
    : location.state?.from?.pathname || '/admin/dashboard'

  async function handleSubmit(e) {
    e.preventDefault()

    try {
      await login(email, password)

      toast.success('Welcome Admin')

      navigate(from)
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <form className="admin-login-form" onSubmit={handleSubmit}>
      <h1>Admin Login</h1>

      <p>{BRAND.name} Admin Portal</p>

      <div className="field">
        <FiMail />

        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="field">
        <FiLock />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>

      <button className="button button--primary" disabled={loading} type="submit">
        {loading ? 'Signing in...' : 'Login'}
      </button>
    </form>
  )
}

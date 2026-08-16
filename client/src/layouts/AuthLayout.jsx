import { Outlet } from 'react-router-dom'
import { BrandMark } from '../components/ui/BrandMark'

/**
 * Authentication route group layout (login, signup, forgot/reset password).
 * Renders a centered card with the brand mark.
 */
export function AuthLayout() {
  return (
    <div className="auth-shell">
      <header className="auth-shell__header">
        <BrandMark />
      </header>
      <main className="auth-shell__main">
        <Outlet />
      </main>
    </div>
  )
}
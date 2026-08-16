import { Link } from 'react-router-dom'
import AdminLoginForm from '../auth/AdminLoginForm'

export default function AdminLoginPage() {
  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <AdminLoginForm />

        <div className="admin-login-footer">
          <Link to="/">← Back to store</Link>
        </div>
      </div>
    </div>
  )
}

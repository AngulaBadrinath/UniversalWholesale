import { NavLink, useLocation } from 'react-router-dom'
import { FiLogOut } from 'react-icons/fi'

import { BrandMark } from '../../ui/BrandMark'
import { adminNavigation } from '../../../data/admin/adminNavigation'
import { useAdminAuthStore } from '../../../admin/stores/useAdminAuthStore'

export function AdminSidebar({ closeSidebar }) {
  const logout = useAdminAuthStore((state) => state.logout)
  const admin = useAdminAuthStore((state) => state.admin)

  const location = useLocation()

  async function handleLogout() {
    try {
      await logout()
    } catch (err) {
      console.error(err)
    }
  }

  const displayName = admin?.name || 'Administrator'
  const displayEmail = admin?.email || 'admin@universalwholesale.com'
  const initial = displayName.charAt(0).toUpperCase()

  return (
    <div className="admin-sidebar">
      {/* Brand */}

      <div className="admin-sidebar__brand">
        <BrandMark to="/admin/dashboard" compact />

        <div>
          <h3>Universal Wholesale</h3>

          <small>Admin Portal</small>
        </div>
      </div>

      {/* Navigation */}

      <nav className="admin-sidebar__nav">
        {adminNavigation.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/admin/dashboard'}
            onClick={closeSidebar}
            className={({ isActive }) =>
              isActive ? 'admin-sidebar__link admin-sidebar__link--active' : 'admin-sidebar__link'
            }
          >
            <Icon size={18} />

            <span>{label}</span>

            <span className="admin-sidebar__indicator" />
          </NavLink>
        ))}
      </nav>

      {/* Footer */}

      <div className="admin-sidebar__footer">
        <div className="admin-sidebar__profile">
          <div className="admin-sidebar__avatar">{initial}</div>

          <div className="admin-sidebar__profile-info">
            <strong>{displayName}</strong>
            <small>{displayEmail}</small>
          </div>
        </div>

        <button type="button" className="admin-sidebar__logout" onClick={handleLogout}>
          <FiLogOut />
          Logout
        </button>
      </div>
    </div>
  )
}

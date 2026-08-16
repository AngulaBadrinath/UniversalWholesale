import { NavLink } from 'react-router-dom'

import { mobileNavigation } from '../../data/navigation'
import { useAuth } from '../../hooks'

export function MobileNavigation() {
  const { isAuthenticated } = useAuth()

  const navigation = mobileNavigation.filter((item) => {
    // Hide Orders & Profile until user logs in
    if (!isAuthenticated && (item.to === '/orders' || item.to === '/profile')) {
      return false
    }

    return true
  })

  return (
    <nav className="bottom-nav" aria-label="Quick navigation">
      {navigation.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={label}
          to={to}
          className={({ isActive }) =>
            isActive ? 'bottom-nav__item bottom-nav__item--active' : 'bottom-nav__item'
          }
        >
          <Icon aria-hidden="true" />

          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

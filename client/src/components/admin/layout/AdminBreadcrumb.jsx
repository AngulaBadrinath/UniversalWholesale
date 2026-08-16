import { Link, useLocation } from 'react-router-dom'
import { FiChevronRight, FiHome } from 'react-icons/fi'

export function AdminBreadcrumb() {
  const { pathname } = useLocation()

  const segments = pathname.split('/').filter(Boolean)

  return (
    <nav className="admin-breadcrumb" aria-label="Breadcrumb">
      <Link to="/admin/dashboard" className="admin-breadcrumb__home">
        <FiHome />
        Dashboard
      </Link>

      {segments.slice(1).map((segment, index) => {
        const url = '/' + segments.slice(0, index + 2).join('/')

        const label = segment.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

        return (
          <span key={url} className="admin-breadcrumb__segment">
            <FiChevronRight />

            <Link to={url}>{label}</Link>
          </span>
        )
      })}
    </nav>
  )
}

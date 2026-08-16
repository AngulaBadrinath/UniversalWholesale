import { Link } from 'react-router-dom'
import logoUrl from '../../uploads/new_Logo.jpeg'

export function BrandMark({ compact = false, to = '/' }) {
  return (
    <Link className="brand-mark" to={to} aria-label="Universal Wholesale home">
      <span className="brand-mark__icon" aria-hidden="true">
        <img className="brand-mark__logo" src={logoUrl} alt="" loading="eager" />
      </span>
      {!compact && (
        <span className="brand-mark__wordmark">
          Universal<span>Wholesale</span>
        </span>
      )}
    </Link>
  )
}

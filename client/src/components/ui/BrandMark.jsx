import { Link } from 'react-router-dom'
import logoUrl from '../../uploads/new_Logo.jpeg'
import { BRAND } from '../../config/brand'

export function BrandMark({ compact = false, to = '/' }) {
  return (
    <Link className="brand-mark" to={to} aria-label={`${BRAND.name} home`}>
      <span className="brand-mark__icon" aria-hidden="true">
        <img className="brand-mark__logo" src={logoUrl} alt="" loading="eager" />
      </span>
      {!compact && (
        <span className="brand-mark__wordmark">
          {BRAND.wordmarkFirst}<span>{BRAND.wordmarkSecond}</span>
        </span>
      )}
    </Link>
  )
}

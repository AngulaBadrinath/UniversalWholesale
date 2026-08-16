import { Link } from 'react-router-dom'
import { FiArrowRight } from 'react-icons/fi'

export function SectionHeader({ eyebrow, title, actionLabel, actionTo, className = '' }) {
  return (
    <div className={`section-heading ${className}`.trim()}>
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
      </div>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="text-link">
          {actionLabel} <FiArrowRight aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}
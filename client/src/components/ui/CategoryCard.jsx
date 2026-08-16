import { Link } from 'react-router-dom'
import { FiArrowRight } from 'react-icons/fi'

export function CategoryCard({ category, to = '/categories', className = '' }) {
  const { label, icon, tone = 'lime' } = category

  return (
    <Link className={`category-card category-card--${tone} ${className}`.trim()} to={to}>
      <span className="category-card__icon" aria-hidden="true">
        {icon}
      </span>
      <span>{label}</span>
      <FiArrowRight aria-hidden="true" />
    </Link>
  )
}
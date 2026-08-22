import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight } from 'react-icons/fi'
import { getCategoryIconData, getCategoryFallbackIcon, getCategoryTone } from '../../utils/categoryIcons'

export function CategoryCard({ category, to = '/categories', className = '' }) {
  const label = category?.label || category?.name || 'Category'
  const tone = category?.tone || getCategoryTone(category?.slug || category?.name)
  const iconData = getCategoryIconData(category)
  const fallbackIcon = getCategoryFallbackIcon(category?.slug || category?.name)
  const [imgError, setImgError] = useState(false)

  return (
    <Link className={`category-card category-card--${tone} ${className}`.trim()} to={to}>
      <span className="category-card__icon" aria-hidden="true">
        {iconData.type === 'image' && !imgError ? (
          <img
            src={iconData.src}
            alt={label}
            className="category-card__img"
            onError={() => setImgError(true)}
            style={{ width: '28px', height: '28px', objectFit: 'contain', borderRadius: '4px' }}
          />
        ) : (
          <span>{iconData.src || fallbackIcon}</span>
        )}
      </span>
      <span>{label}</span>
      <FiArrowRight aria-hidden="true" />
    </Link>
  )
}
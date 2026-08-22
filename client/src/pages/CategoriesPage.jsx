import { Link } from 'react-router-dom'
import { PageSkeleton, ErrorState, EmptyState, Button } from '../components/ui'
import { useCategories } from '../hooks/useCategories'
import { getCategoryIconData, getCategoryFallbackIcon } from '../utils/categoryIcons'

export function CategoriesPage() {
  const { data, isLoading, isError, refetch } = useCategories()

  if (isLoading) return <PageSkeleton rows={4} />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div className="shell page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">SHOP BY CATEGORY</p>
          <h1>Browse categories</h1>
        </div>
      </div>

      {!data || data.length === 0 ? (
        <EmptyState
          title="No Categories Available"
          description="We're updating our catalog. Please check back shortly or return to home."
          action={
            <Button className="button--primary" to="/">
              Return Home
            </Button>
          }
        />
      ) : (
        <div className="category-grid">
          {data.map((category) => {
            const iconData = getCategoryIconData(category)
            const fallbackIcon = getCategoryFallbackIcon(category.slug || category.name)

            return (
              <Link
                to={`/products?category=${category.slug}`}
                className="category-card"
                key={category.slug || category.name}
              >
                <span className="category-card__icon" aria-hidden="true">
                  {iconData.type === 'image' ? (
                    <img
                      src={iconData.src}
                      alt={category.name}
                      style={{ width: '32px', height: '32px', objectFit: 'contain', borderRadius: '4px' }}
                      onError={(e) => {
                        e.target.style.display = 'none'
                        if (e.target.nextSibling) e.target.nextSibling.style.display = 'inline-block'
                      }}
                    />
                  ) : null}
                  <span style={{ display: iconData.type === 'image' ? 'none' : 'inline-block' }}>
                    {iconData.src || fallbackIcon}
                  </span>
                </span>
                <strong>{category.name}</strong>
                <span className="category-card__count">
                  {category.count ? `${category.count} products` : 'Shop now →'}
                </span>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}


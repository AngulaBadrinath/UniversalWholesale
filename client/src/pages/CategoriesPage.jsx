import { Link } from 'react-router-dom'
import { PageSkeleton, ErrorState, EmptyState, Button } from '../components/ui'
import { useCategories } from '../hooks/useCategories'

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
          {data.map((category) => (
            <Link
              to={`/products?category=${category.slug}`}
              className="category-card"
              key={category.slug || category.name}
            >
              <span className="category-card__icon" aria-hidden="true">
                {category.icon || '🛒'}
              </span>
              <strong>{category.name}</strong>
              <span className="category-card__count">
                {category.count ? `${category.count} products` : 'Shop now →'}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

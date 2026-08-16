export function Skeleton({ className = '', variant = 'text' }) {
  return <span className={`skeleton skeleton--${variant} ${className}`.trim()} aria-hidden="true" />
}

export function ProductCardSkeleton() {
  return (
    <div className="product-card-skeleton" aria-hidden="true">
      <Skeleton variant="image" />
      <Skeleton variant="text" className="skeleton--short" />
      <Skeleton variant="text" className="skeleton--medium" />
      <Skeleton variant="text" className="skeleton--short" />
    </div>
  )
}
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FiSliders } from 'react-icons/fi'
import { useProducts } from '../hooks/useProducts'
import { useCart } from '../hooks/useCart'
import {
  ProductCard,
  Pagination,
  PageSkeleton,
  EmptyState,
  ErrorState,
  Input,
  Button,
} from '../components/ui'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'discount', label: 'Biggest discount' },
]

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)

  const q = searchParams.get('q') || ''
  const category = searchParams.get('category') || ''
  const sort = searchParams.get('sort') || 'newest'
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const inStock = searchParams.get('inStock') || ''
  const page = Number(searchParams.get('page') || 1)

  const params = useMemo(() => {
    const p = { page, limit: 12, sort }
    if (q) p.q = q
    if (category) p.category = category
    if (minPrice) p.minPrice = minPrice
    if (maxPrice) p.maxPrice = maxPrice
    if (inStock === 'true') p.inStock = 'true'
    return p
  }, [q, category, sort, minPrice, maxPrice, inStock, page])

  const { data, isLoading, isError, refetch } = useProducts(params)
  const { items, addItem, updateQuantity } = useCart()

  const handleFilterChange = (key, value) => {
    const next = new URLSearchParams(searchParams)

    if (value) next.set(key, value)
    else next.delete(key)

    if (key !== 'page') {
      next.set('page', '1')
    }

    setSearchParams(next)
  }

  const handlePageChange = (page) => {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(page))
    setSearchParams(next)
  }

  const cartQuantity = (productId) => {
    const item = items.find((i) => i.product._id === productId)
    return item ? item.quantity : 0
  }

  const handleAddToCart = (product, qty) => {
    if (qty === 0) {
      updateQuantity(product._id, 0)
    } else if (qty === 1 && cartQuantity(product._id) === 0) {
      addItem(product, 1)
    } else {
      updateQuantity(product._id, qty)
    }
  }

  return (
    <div className="shell page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">BROWSE & SHOP</p>
          <h1>{q ? `Results for "${q}"` : category ? category : 'All products'}</h1>
        </div>
        <button
          className="button button--soft"
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          aria-expanded={showFilters}
        >
          <FiSliders aria-hidden="true" /> Filters
        </button>
      </div>

      {showFilters && (
        <div className="filters-panel" aria-label="Product filters">
          <div className="filters-panel__grid">
            <Input
              label="Min price ($)"
              name="minPrice"
              type="number"
              value={minPrice}
              onChange={(e) => handleFilterChange('minPrice', e.target.value)}
              placeholder="e.g. 20"
            />
            <Input
              label="Max price ($)"
              name="maxPrice"
              type="number"
              value={maxPrice}
              onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
              placeholder="e.g. 500"
            />
            <div className="field">
              <label className="field__label" htmlFor="filter-stock">
                Availability
              </label>
              <select
                className="field__input"
                id="filter-stock"
                value={inStock}
                onChange={(e) => handleFilterChange('inStock', e.target.value)}
              >
                <option value="">All</option>
                <option value="true">In stock</option>
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="sort-bar">
        <label htmlFor="sort-by">Sort by</label>
        <select
          id="sort-by"
          className="field__input"
          value={sort}
          onChange={(e) => handleFilterChange('sort', e.target.value)}
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <PageSkeleton rows={4} />}

      {isError && <ErrorState title="We could not load products." onRetry={() => refetch()} />}

      {!isLoading && !isError && data?.products?.length === 0 && (
        <EmptyState
          title="No products found"
          description="We couldn't find any products matching your search criteria. Try clearing filters or exploring our full catalog."
          action={
            <Button className="button--primary" to="/products">
              Browse All Products
            </Button>
          }
        />
      )}

      {!isLoading && !isError && data?.products?.length > 0 && (
        <>
          <div className="product-grid">
            {data.products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAddToCart={handleAddToCart}
                quantity={cartQuantity(product._id)}
              />
            ))}
          </div>
          {data.pagination?.pages > 1 && (
            <Pagination
              page={data.pagination.page}
              totalPages={data.pagination.pages}
              onChange={handlePageChange}
            />
          )}
        </>
      )}
    </div>
  )
}

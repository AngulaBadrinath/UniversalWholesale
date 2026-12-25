import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FiSliders, FiX, FiCheck, FiRotateCcw, FiTag, FiDollarSign, FiLayers } from 'react-icons/fi'
import { useProducts } from '../hooks/useProducts'
import { useCategories } from '../hooks/useCategories'
import { useCart } from '../hooks/useCart'
import { getCategoryIconData, getCategoryFallbackIcon } from '../utils/categoryIcons'
import {
  ProductCard,
  Pagination,
  PageSkeleton,
  EmptyState,
  ErrorState,
  Button,
} from '../components/ui'
import '../styles/pages/products.css'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'discount', label: 'Biggest discount' },
]

const PRICE_PRESETS = [
  { label: 'Under $50', min: '', max: '50' },
  { label: '$50 – $100', min: '50', max: '100' },
  { label: '$100 – $200', min: '100', max: '200' },
  { label: '$200+', min: '200', max: '' },
]

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showMobileDrawer, setShowMobileDrawer] = useState(false)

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
  const { data: categories = [] } = useCategories()
  const { items, addItem, updateQuantity } = useCart()

  // Calculate active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0
    if (category) count++
    if (minPrice || maxPrice) count++
    if (inStock === 'true') count++
    return count
  }, [category, minPrice, maxPrice, inStock])

  const handleFilterChange = (key, value) => {
    const next = new URLSearchParams(searchParams)

    if (value) next.set(key, value)
    else next.delete(key)

    if (key !== 'page') {
      next.set('page', '1')
    }

    setSearchParams(next)
  }

  const handlePricePreset = (presetMin, presetMax) => {
    const next = new URLSearchParams(searchParams)
    if (presetMin) next.set('minPrice', presetMin)
    else next.delete('minPrice')

    if (presetMax) next.set('maxPrice', presetMax)
    else next.delete('maxPrice')

    next.set('page', '1')
    setSearchParams(next)
  }

  const handleClearAllFilters = () => {
    const next = new URLSearchParams()
    if (q) next.set('q', q)
    if (sort && sort !== 'newest') next.set('sort', sort)
    setSearchParams(next)
  }

  const handlePageChange = (newPage) => {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(newPage))
    setSearchParams(next)
  }

  const cartQuantity = (productId) => {
    const item = items.find((i) => (i.product._id || i.product.id) === productId)
    return item ? item.quantity : 0
  }

  const handleAddToCart = (product, qty) => {
    const prodId = product._id || product.id
    if (qty === 0) {
      updateQuantity(prodId, 0)
    } else if (qty === 1 && cartQuantity(prodId) === 0) {
      addItem(product, 1)
    } else {
      updateQuantity(prodId, qty)
    }
  }

  // Reusable Filter Content
  const renderFilterControls = (isDrawer = false) => (
    <div className="filter-card">
      <div className="filter-card__header">
        <h3 className="filter-card__title">
          <FiSliders /> Filters
        </h3>
        {activeFilterCount > 0 && (
          <button
            type="button"
            className="filter-card__clear-btn"
            onClick={handleClearAllFilters}
          >
            Clear all ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Categories */}
      {categories && categories.length > 0 && (
        <div className="filter-section">
          <div className="filter-section__header">
            <span>
              <FiLayers style={{ marginRight: '6px' }} /> Category
            </span>
          </div>
          <div className="filter-categories-list">
            <button
              type="button"
              className={`filter-cat-item ${!category ? 'filter-cat-item--active' : ''}`}
              onClick={() => {
                handleFilterChange('category', '')
                if (isDrawer) setShowMobileDrawer(false)
              }}
            >
              <span>All Categories</span>
              {!category && <FiCheck />}
            </button>
            {categories.map((cat) => {
              const iconData = getCategoryIconData(cat)
              const fallbackIcon = getCategoryFallbackIcon(cat.slug || cat.name)
              const isSelected = category === cat.name || category === cat.slug

              return (
                <button
                  key={cat._id || cat.name}
                  type="button"
                  className={`filter-cat-item ${isSelected ? 'filter-cat-item--active' : ''}`}
                  onClick={() => {
                    handleFilterChange('category', cat.name)
                    if (isDrawer) setShowMobileDrawer(false)
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {iconData.type === 'image' ? (
                      <img
                        src={iconData.src}
                        alt=""
                        style={{ width: '18px', height: '18px', objectFit: 'contain' }}
                        onError={(e) => {
                          e.target.style.display = 'none'
                          if (e.target.nextSibling) e.target.nextSibling.style.display = 'inline'
                        }}
                      />
                    ) : null}
                    <span style={{ display: iconData.type === 'image' ? 'none' : 'inline' }}>
                      {iconData.src || fallbackIcon}
                    </span>
                    <span>{cat.name}</span>
                  </span>
                  {isSelected && <FiCheck />}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div className="filter-section">
        <div className="filter-section__header">
          <span>
            <FiDollarSign style={{ marginRight: '4px' }} /> Price Range
          </span>
        </div>

        <div className="filter-price-presets">
          {PRICE_PRESETS.map((preset, idx) => {
            const isActive = minPrice === preset.min && maxPrice === preset.max
            return (
              <button
                key={idx}
                type="button"
                className={`filter-preset-pill ${isActive ? 'filter-preset-pill--active' : ''}`}
                onClick={() => {
                  handlePricePreset(preset.min, preset.max)
                  if (isDrawer) setShowMobileDrawer(false)
                }}
              >
                {preset.label}
              </button>
            )
          })}
        </div>

        <div className="filter-price-inputs">
          <div className="filter-price-input-group">
            <label htmlFor={`min-price-${isDrawer ? 'm' : 'd'}`}>Min Price</label>
            <div className="filter-price-input-wrapper">
              <span>$</span>
              <input
                id={`min-price-${isDrawer ? 'm' : 'd'}`}
                type="number"
                min="0"
                placeholder="0"
                value={minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
              />
            </div>
          </div>
          <div className="filter-price-input-group">
            <label htmlFor={`max-price-${isDrawer ? 'm' : 'd'}`}>Max Price</label>
            <div className="filter-price-input-wrapper">
              <span>$</span>
              <input
                id={`max-price-${isDrawer ? 'm' : 'd'}`}
                type="number"
                min="0"
                placeholder="500"
                value={maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Availability */}
      <div className="filter-section">
        <div className="filter-section__header">
          <span>
            <FiTag style={{ marginRight: '6px' }} /> Availability
          </span>
        </div>
        <div className="filter-segmented-control">
          <button
            type="button"
            className={`filter-segment-btn ${!inStock ? 'filter-segment-btn--active' : ''}`}
            onClick={() => {
              handleFilterChange('inStock', '')
              if (isDrawer) setShowMobileDrawer(false)
            }}
          >
            All Items
          </button>
          <button
            type="button"
            className={`filter-segment-btn ${inStock === 'true' ? 'filter-segment-btn--active' : ''}`}
            onClick={() => {
              handleFilterChange('inStock', 'true')
              if (isDrawer) setShowMobileDrawer(false)
            }}
          >
            In Stock
          </button>
        </div>
      </div>

      {/* Sort Option (if inside sidebar) */}
      <div className="filter-section">
        <div className="filter-section__header">
          <span>Sort Order</span>
        </div>
        <select
          className="filter-select"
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
    </div>
  )

  return (
    <div className="shell products-page-container">
      {/* Header Bar */}
      <div className="products-topbar">
        <div className="products-topbar__title-group">
          <p className="eyebrow">BROWSE & SHOP</p>
          <h1>{q ? `Results for "${q}"` : category ? category : 'All Products'}</h1>
          {data?.pagination?.total !== undefined && (
            <p className="products-topbar__count">
              Showing {data.products?.length || 0} of {data.pagination.total} products
            </p>
          )}
        </div>

        <div className="products-topbar__actions">
          <button
            type="button"
            className="mobile-filter-btn"
            onClick={() => setShowMobileDrawer(true)}
            aria-label="Open filter options"
          >
            <FiSliders />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="mobile-filter-btn__badge">{activeFilterCount}</span>
            )}
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="products-layout">
        {/* Desktop Filter Sidebar */}
        <aside className="filter-sidebar-desktop" aria-label="Product filters sidebar">
          {renderFilterControls(false)}
        </aside>

        {/* Products Main Column */}
        <div className="products-main-content">
          {/* Active Filter Chips */}
          {(activeFilterCount > 0 || q) && (
            <div className="active-filters-bar">
              {q && (
                <span className="active-filter-pill">
                  Search: &ldquo;{q}&rdquo;
                  <button type="button" onClick={() => handleFilterChange('q', '')}>
                    <FiX />
                  </button>
                </span>
              )}
              {category && (
                <span className="active-filter-pill">
                  Category: {category}
                  <button type="button" onClick={() => handleFilterChange('category', '')}>
                    <FiX />
                  </button>
                </span>
              )}
              {(minPrice || maxPrice) && (
                <span className="active-filter-pill">
                  Price: ${minPrice || '0'} – ${maxPrice || 'Any'}
                  <button
                    type="button"
                    onClick={() => {
                      handleFilterChange('minPrice', '')
                      handleFilterChange('maxPrice', '')
                    }}
                  >
                    <FiX />
                  </button>
                </span>
              )}
              {inStock === 'true' && (
                <span className="active-filter-pill">
                  In Stock Only
                  <button type="button" onClick={() => handleFilterChange('inStock', '')}>
                    <FiX />
                  </button>
                </span>
              )}
              <button
                type="button"
                className="filter-card__clear-btn"
                onClick={handleClearAllFilters}
              >
                Clear all
              </button>
            </div>
          )}

          {isLoading && <PageSkeleton rows={4} />}

          {isError && <ErrorState title="We could not load products." onRetry={() => refetch()} />}

          {!isLoading && !isError && data?.products?.length === 0 && (
            <EmptyState
              title="No products found"
              description="We couldn't find any products matching your selected filter criteria. Try clearing filters or exploring our full catalog."
              action={
                <Button className="button--primary" onClick={handleClearAllFilters}>
                  Clear Filters & Browse All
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
      </div>

      {/* Mobile Slide-Over Drawer */}
      {showMobileDrawer && (
        <div className="filters-drawer-overlay" onClick={() => setShowMobileDrawer(false)}>
          <div className="filters-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="filters-drawer__header">
              <h2>
                <FiSliders /> Filters
              </h2>
              <button
                type="button"
                className="filters-drawer__close"
                onClick={() => setShowMobileDrawer(false)}
                aria-label="Close filters"
              >
                <FiX />
              </button>
            </div>

            <div className="filters-drawer__body">{renderFilterControls(true)}</div>

            <div className="filters-drawer__footer">
              <button
                type="button"
                className="button button--soft"
                onClick={handleClearAllFilters}
              >
                <FiRotateCcw /> Reset
              </button>
              <button
                type="button"
                className="button button--primary"
                onClick={() => setShowMobileDrawer(false)}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

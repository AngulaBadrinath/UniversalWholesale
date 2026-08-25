import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiSearch, FiX, FiArrowRight, FiAlertCircle, FiLoader, FiLayers } from 'react-icons/fi'
import { useProductSuggestions } from '../../hooks/useProducts'
import { formatCurrency } from '../../utils/formatCurrency'
import { getProductImage } from '../../utils/productImage'

export function SearchAutocomplete({ className = '', placeholder = 'Search by product name or brand', onSelect }) {
  const [inputValue, setInputValue] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const containerRef = useRef(null)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  // 150-250ms debounce (200ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(inputValue.trim())
    }, 200)

    return () => clearTimeout(timer)
  }, [inputValue])

  const { data, isLoading, isError, refetch } = useProductSuggestions(debouncedQuery)

  const products = useMemo(() => data?.products || [], [data?.products])
  const categories = useMemo(() => data?.categories || [], [data?.categories])
  const categoryIntent = data?.categoryIntent || null
  const totalMatches = data?.totalMatches || 0

  // Build navigable items list for keyboard up/down arrows
  const navigableItems = useMemo(() => {
    const items = []
    if (categoryIntent) {
      items.push({ type: 'intent', data: categoryIntent })
    }
    categories.forEach((cat) => {
      items.push({ type: 'category', data: cat })
    })
    products.forEach((prod) => {
      items.push({ type: 'product', data: prod })
    })
    if (debouncedQuery.length >= 2) {
      items.push({ type: 'action_all', query: debouncedQuery })
    }
    return items
  }, [categoryIntent, categories, products, debouncedQuery])

  // Reset active keyboard index on query changes
  useEffect(() => {
    setActiveIndex(-1)
  }, [debouncedQuery])

  // Outside click listener to dismiss dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [])

  // Keyboard shortcuts (Cmd+K / Ctrl+K)
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        setIsOpen(true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleProductClick = useCallback(
    (product) => {
      const prodId = product.id || product._id || product.slug
      if (!prodId) return
      setIsOpen(false)
      onSelect?.()
      navigate(`/products/${prodId}`)
    },
    [navigate, onSelect],
  )

  const handleCategoryClick = useCallback(
    (category) => {
      const target = category.name || category.slug
      if (!target) return
      setIsOpen(false)
      onSelect?.()
      navigate(`/products?category=${encodeURIComponent(target)}`)
    },
    [navigate, onSelect],
  )

  const handleSearchSubmit = useCallback(
    (queryToSubmit) => {
      const q = (queryToSubmit || inputValue).trim()
      if (!q) return
      setIsOpen(false)
      onSelect?.()
      navigate(`/products?q=${encodeURIComponent(q)}`)
    },
    [inputValue, navigate, onSelect],
  )

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        setIsOpen(true)
        return
      }
    }

    if (e.key === 'Escape') {
      setIsOpen(false)
      inputRef.current?.blur()
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (prev < navigableItems.length - 1 ? prev + 1 : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : navigableItems.length - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (activeIndex >= 0 && activeIndex < navigableItems.length) {
        const item = navigableItems[activeIndex]
        if (item.type === 'product') {
          handleProductClick(item.data)
        } else if (item.type === 'category' || item.type === 'intent') {
          handleCategoryClick(item.data)
        } else if (item.type === 'action_all') {
          handleSearchSubmit(item.query)
        }
      } else {
        handleSearchSubmit(inputValue)
      }
    }
  }

  const handleClear = () => {
    setInputValue('')
    setDebouncedQuery('')
    setActiveIndex(-1)
    setIsOpen(false)
    inputRef.current?.focus()
  }

  const showDropdown = isOpen && debouncedQuery.length >= 2

  return (
    <div className={`search-autocomplete-container ${className}`.trim()} ref={containerRef}>
      <form
        className="search-field search-autocomplete-field"
        onSubmit={(e) => {
          e.preventDefault()
          handleSearchSubmit(inputValue)
        }}
      >
        <FiSearch className="search-field__icon" aria-hidden="true" />

        <input
          ref={inputRef}
          type="search"
          placeholder={placeholder}
          aria-label="Search wholesale products"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value)
            setIsOpen(true)
          }}
          onFocus={() => {
            if (inputValue.trim().length >= 2) setIsOpen(true)
          }}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          spellCheck="false"
        />

        {isLoading && debouncedQuery.length >= 2 ? (
          <FiLoader className="search-field__spinner animate-spin" aria-label="Loading search" />
        ) : inputValue ? (
          <button
            type="button"
            className="search-field__clear-btn"
            onClick={handleClear}
            aria-label="Clear search"
          >
            <FiX />
          </button>
        ) : (
          <kbd className="search-field__kbd">⌘ K</kbd>
        )}
      </form>

      {showDropdown && (
        <div className="search-dropdown-menu" role="listbox" id="search-suggestions-list">
          {/* State 1: LOADING */}
          {isLoading && !products.length && !categories.length && !categoryIntent && (
            <div className="search-status-box">
              <FiLoader className="animate-spin" style={{ fontSize: '1.2rem', color: 'rgb(var(--green))' }} />
              <span>Searching wholesale catalog...</span>
            </div>
          )}

          {/* State 2: ERROR */}
          {!isLoading && isError && (
            <div className="search-status-box search-status-box--error">
              <FiAlertCircle style={{ color: '#ef4444', fontSize: '1.2rem' }} />
              <div>
                <p>Unable to load search results.</p>
                <button type="button" className="search-retry-link" onClick={() => refetch()}>
                  Try again
                </button>
              </div>
            </div>
          )}

          {/* State 3: NO RESULTS */}
          {!isLoading && !isError && products.length === 0 && categories.length === 0 && !categoryIntent && (
            <div className="search-empty-box">
              <p className="search-empty-box__title">No results found for &ldquo;{debouncedQuery}&rdquo;</p>
              <p className="search-empty-box__desc">Try another product name, brand, or category.</p>
              <button
                type="button"
                className="button button--primary button--sm"
                onClick={() => {
                  setIsOpen(false)
                  navigate('/products')
                }}
              >
                Browse All Products
              </button>
            </div>
          )}

          {/* State 4: RESULTS */}
          {!isError && (products.length > 0 || categories.length > 0 || categoryIntent) && (
            <div className="search-results-content">
              {/* Category Intent Banner */}
              {categoryIntent && (
                <div
                  className={`search-category-banner ${
                    activeIndex === navigableItems.findIndex((i) => i.type === 'intent')
                      ? 'search-item--active'
                      : ''
                  }`}
                  onClick={() => handleCategoryClick(categoryIntent)}
                  role="option"
                  aria-selected={activeIndex === navigableItems.findIndex((i) => i.type === 'intent')}
                >
                  <span className="search-category-banner__icon">{categoryIntent.icon || '🥤'}</span>
                  <div className="search-category-banner__text">
                    <span className="search-category-banner__label">Category Intent</span>
                    <strong className="search-category-banner__title">{categoryIntent.name}</strong>
                    {categoryIntent.description && (
                      <small className="search-category-banner__desc">{categoryIntent.description}</small>
                    )}
                  </div>
                  <FiArrowRight className="search-category-banner__arrow" />
                </div>
              )}

              {/* Matched Categories List */}
              {categories.length > 0 && (
                <div className="search-section">
                  <div className="search-section__header">
                    <FiLayers style={{ marginRight: '4px' }} /> Categories
                  </div>
                  <div className="search-category-chips">
                    {categories.map((cat, idx) => {
                      const itemIndex = navigableItems.findIndex(
                        (i) => i.type === 'category' && i.data.name === cat.name,
                      )
                      const isItemActive = activeIndex === itemIndex
                      return (
                        <button
                          key={cat.slug || idx}
                          type="button"
                          className={`search-category-chip ${isItemActive ? 'search-item--active' : ''}`}
                          onClick={() => handleCategoryClick(cat)}
                          role="option"
                          aria-selected={isItemActive}
                        >
                          <span>{cat.icon || '📦'}</span>
                          <span>{cat.name}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Matched Products List */}
              {products.length > 0 && (
                <div className="search-section">
                  <div className="search-section__header">Products ({totalMatches})</div>
                  <div className="search-products-list">
                    {products.map((prod) => {
                      const itemIndex = navigableItems.findIndex(
                        (i) => i.type === 'product' && i.data.id === prod.id,
                      )
                      const isItemActive = activeIndex === itemIndex
                      const image = getProductImage(prod)

                      return (
                        <div
                          key={prod.id}
                          className={`search-product-item ${isItemActive ? 'search-item--active' : ''}`}
                          onClick={() => handleProductClick(prod)}
                          role="option"
                          aria-selected={isItemActive}
                        >
                          <img
                            src={image}
                            alt=""
                            className="search-product-item__thumb"
                            onError={(e) => {
                              e.currentTarget.src = '/placeholder-product.png'
                            }}
                          />
                          <div className="search-product-item__info">
                            <span className="search-product-item__name">{prod.name}</span>
                            <span className="search-product-item__meta">
                              {prod.brand} {prod.weight ? `• ${prod.weight}` : ''}
                            </span>
                          </div>
                          <div className="search-product-item__price">
                            <strong>{formatCurrency(prod.sellingPrice)}</strong>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Actions Footer */}
              <div className="search-dropdown-footer">
                {categoryIntent && (
                  <button
                    type="button"
                    className="search-action-btn search-action-btn--category"
                    onClick={() => handleCategoryClick(categoryIntent)}
                  >
                    <span>Browse {categoryIntent.name}</span>
                    <FiArrowRight />
                  </button>
                )}
                <button
                  type="button"
                  className={`search-action-btn search-action-btn--all ${
                    activeIndex === navigableItems.findIndex((i) => i.type === 'action_all')
                      ? 'search-item--active'
                      : ''
                  }`}
                  onClick={() => handleSearchSubmit(debouncedQuery)}
                  role="option"
                  aria-selected={activeIndex === navigableItems.findIndex((i) => i.type === 'action_all')}
                >
                  <span>Show all results for &ldquo;{debouncedQuery}&rdquo;</span>
                  <FiArrowRight />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

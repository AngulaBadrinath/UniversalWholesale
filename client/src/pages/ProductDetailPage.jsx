import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  FiArrowLeft,
  FiShoppingBag,
  FiTruck,
  FiCheckCircle,
  FiMessageCircle,
  FiFileText,
} from 'react-icons/fi'
import { useQuery } from '@tanstack/react-query'

import { productsApi } from '../services/api'
import { useProduct } from '../hooks/useProducts'
import { useCart } from '../hooks/useCart'

import {
  PageSkeleton,
  ErrorState,
  QuantitySelector,
  Button,
  ProductCard,
} from '../components/ui'

import { getProductImage } from '../utils/productImage'
import { formatCurrency, roundCurrency } from '../utils/formatCurrency'
import '../styles/pages/product-detail.css'

export function ProductDetailPage() {
  const { id } = useParams()

  const { data: product, isLoading, isError, refetch } = useProduct(id)

  const { items, addItem, updateQuantity } = useCart()

  const [activeImage, setActiveImage] = useState(0)

  const { data: relatedProducts } = useQuery({
    queryKey: ['products', id, 'related'],
    queryFn: () => productsApi.getRelated(id).then((res) => res.data.data.products),
    enabled: Boolean(id),
  })

  if (isLoading) return <PageSkeleton rows={4} />

  if (isError) return <ErrorState onRetry={() => refetch()} />

  const cartItem = items.find((i) => i.product._id === product._id)

  const quantity = cartItem ? cartItem.quantity : 0

  const outOfStock = product.stock <= 0

  const lowStock = product.stock > 0 && product.stock <= (product.lowStockThreshold || 10)

  const savings = Math.max(0, roundCurrency((product.mrp || product.sellingPrice) - product.sellingPrice))
  const discountPercent =
    product.mrp && product.mrp > product.sellingPrice
      ? Math.round((savings / product.mrp) * 100)
      : 0

  const handleAddToCart = () => {
    if (quantity === 0) {
      addItem(product, 1)
    } else {
      updateQuantity(product._id, quantity + 1)
    }
  }

  return (
    <div className="shell page-section">
      <Link className="button button--ghost" to="/products">
        <FiArrowLeft />
        Back to Products
      </Link>

      <div className="product-detail">
        {/* LEFT */}

        <div className="product-detail__gallery">
          <div className="product-detail__main-image">
            <img
              src={product.images?.[activeImage] || getProductImage(product)}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = '/placeholder-product.svg'
              }}
            />
          </div>

          {product.images?.length > 1 && (
            <div className="product-detail__thumbs">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  type="button"
                  className={`product-detail__thumb ${
                    activeImage === index ? 'product-detail__thumb--active' : ''
                  }`}
                  onClick={() => setActiveImage(index)}
                >
                  <img
                    src={image}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.src = '/placeholder-product.svg'
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT */}

        <div className="product-detail__info">
          <span className="product-category">{product.category?.name}</span>

          <h1 className="product-title">{product.name}</h1>

          <div className="product-meta">
            <span>
              <strong>Brand:</strong> {product.brand}
            </span>

            <span>
              <strong>Pack:</strong> {product.weight}
            </span>
          </div>

          <div className="price-card">
            {product.mrp > product.sellingPrice && (
              <div className="price-card__mrp-line">
                <span className="price-card__mrp-label">MRP:</span>
                <span className="price-card__mrp-amount">{formatCurrency(product.mrp)}</span>
              </div>
            )}

            <div className="price-card__selling-line">
              <span className="price-card__selling-amount">{formatCurrency(product.sellingPrice)}</span>
              {savings > 0 && (
                <span className="price-card__savings-badge">
                  Save {formatCurrency(savings)} {discountPercent > 0 ? `(${discountPercent}% OFF)` : ''}
                </span>
              )}
            </div>
          </div>

          <div className="stock-card">
            {outOfStock ? (
              <span className="stock stock--out">✖ Out of Stock</span>
            ) : lowStock ? (
              <span className="stock stock--low">⚠ Only {product.stock} left</span>
            ) : (
              <span className="stock stock--good">✔ {product.stock} Units Available</span>
            )}
          </div>

          <div className="benefits-card">
            <h3>Wholesale Benefits</h3>

            <ul>
              <li>
                <FiTruck />
                Fast Business Delivery
              </li>

              <li>
                <FiFileText />
                Invoice Included
              </li>

              <li>
                <FiMessageCircle />
                WhatsApp Confirmation
              </li>

              <li>
                <FiCheckCircle />
                Cash on Delivery Available
              </li>
            </ul>
          </div>

          <div className="product-detail__actions">
            {quantity > 0 ? (
              <QuantitySelector
                value={quantity}
                onChange={(next) => updateQuantity(product._id, next)}
              />
            ) : (
              <Button className="button--primary" onClick={handleAddToCart} disabled={outOfStock}>
                <FiShoppingBag />
                Add To Cart
              </Button>
            )}
          </div>

          <div className="description-card">
            <h3>Description</h3>

            <p>{product.description}</p>
          </div>
        </div>
      </div>

      {relatedProducts?.length > 0 && (
        <section className="related-products">
          <h2>You May Also Like</h2>

          <div className="product-grid">
            {relatedProducts.map((item) => {
              const relatedCartItem = items.find((i) => i.product._id === item._id)

              const relatedQuantity = relatedCartItem ? relatedCartItem.quantity : 0

              return (
                <ProductCard
                  key={item._id}
                  product={item}
                  quantity={relatedQuantity}
                  onAddToCart={(product, qty) => {
                    if (qty === 0) {
                      updateQuantity(product._id, 0)
                    } else if (qty === 1 && !items.find((i) => i.product._id === product._id)) {
                      addItem(product, 1)
                    } else {
                      updateQuantity(product._id, qty)
                    }
                  }}
                />
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}

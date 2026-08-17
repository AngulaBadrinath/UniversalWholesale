import { memo } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import '../../styles/components/product-card.css'

import { Badge } from './Badge'
import { Price } from './Price'
import { QuantitySelector } from './QuantitySelector'
import { getProductImage } from '../../utils/productImage'
import { useCart } from '../../hooks/useCart'

export const ProductCard = memo(function ProductCard({
  product,
  onAddToCart,
  quantity: propQuantity,
  className = '',
}) {
  const { items, addItem, updateQuantity } = useCart()
  const { _id, name, sellingPrice, mrp, weight, brand, sku, stock, lowStockThreshold } = product

  const productId = _id || product.id
  const image = getProductImage(product)

  const outOfStock = stock <= 0
  const lowStock = stock > 0 && stock <= (lowStockThreshold || 10)

  const discountAmount = Math.max(0, (mrp || sellingPrice) - sellingPrice)
  const discountPercent = mrp && mrp > sellingPrice ? Math.round((discountAmount / mrp) * 100) : 0

  const cartItemQuantity =
    propQuantity !== undefined
      ? propQuantity
      : items.find((i) => (i.product._id || i.product.id) === productId)?.quantity || 0

  const handleCartChange = (qty) => {
    if (onAddToCart) {
      onAddToCart(product, qty)
      return
    }

    if (qty === 0) {
      updateQuantity(productId, 0)
    } else if (qty === 1 && cartItemQuantity === 0) {
      addItem(product, 1)
      try {
        toast.success('Added to cart')
      } catch (err) {
        console.debug(err)
      }
    } else {
      updateQuantity(productId, qty)
    }
  }

  return (
    <article className={`product-card ${className}`.trim()}>
      <div className="product-card__media">
        <Link to={`/products/${productId}`} aria-label={name}>
          <img
            src={image}
            alt={name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = '/placeholder-product.png'
            }}
            onLoad={(e) => {
              e.currentTarget.setAttribute('data-loaded', 'true')
            }}
          />
        </Link>

        {outOfStock && (
          <Badge className="product-card__badge product-card__badge--out">Out of Stock</Badge>
        )}

        {!outOfStock && lowStock && (
          <Badge className="product-card__badge product-card__badge--low">Low Stock</Badge>
        )}

        {!outOfStock && discountPercent > 0 && (
          <Badge className="product-card__badge product-card__badge--discount">
            {discountPercent}% OFF
          </Badge>
        )}
      </div>

      <div className="product-card__body">
        {!outOfStock && lowStock && (
          <span className="product-card__stock-tag product-card__stock-tag--low">
            ⚠️ Low Stock ({stock} left)
          </span>
        )}

        <Link to={`/products/${productId}`} className="product-card__name" title={name}>
          {name}
        </Link>

        <div className="product-card__meta">
          {brand && <span className="product-card__brand">{brand}</span>}
          {brand && weight && <span className="product-card__separator">•</span>}
          {weight && <span className="product-card__unit">{weight}</span>}
        </div>

        {sku && <p className="product-card__sku">SKU: {sku}</p>}

        {outOfStock ? (
          <p className="product-card__stock product-card__stock--out">Currently unavailable</p>
        ) : (
          !lowStock && (
            <p className="product-card__stock product-card__stock--available">
              ✔ {stock} units available
            </p>
          )
        )}

        <div className="product-card__pricing-stack">
          {mrp > sellingPrice && (
            <div className="product-card__mrp-row">
              <span className="product-card__mrp-label">MRP:</span>
              <span className="product-card__mrp">${mrp.toFixed(2)}</span>
            </div>
          )}

          <div className="product-card__price-row">
            <span className="product-card__price">${sellingPrice.toFixed(2)}</span>
          </div>

          {discountAmount > 0 && (
            <div className="product-card__save-tag">
              Save ${discountAmount.toFixed(2)} ({discountPercent}% OFF)
            </div>
          )}
        </div>

        <div className="product-card__footer">
          {cartItemQuantity > 0 ? (
            <QuantitySelector value={cartItemQuantity} onChange={(next) => handleCartChange(next)} />
          ) : (
            <button
              className="button button--primary button--sm product-card__button"
              type="button"
              disabled={outOfStock}
              onClick={() => {
                handleCartChange(1)
              }}
            >
              {outOfStock ? 'Unavailable' : 'Add to Cart'}
            </button>
          )}
        </div>
      </div>
    </article>
  )
})

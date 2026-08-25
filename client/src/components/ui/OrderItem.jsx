import { Link } from 'react-router-dom'
import { FiPackage, FiCheck } from 'react-icons/fi'
import { Price } from './Price'
import { getProductImage } from '../../utils/productImage'
import { roundCurrency } from '../../utils/formatCurrency'

export function OrderItem({ item }) {
  if (!item) return null

  // 1. Robust Product ID resolution (handles populated object or raw ObjectId string)
  const rawProduct = item.product
  const productId =
    (typeof rawProduct === 'object'
      ? rawProduct?._id || rawProduct?.id
      : typeof rawProduct === 'string' && rawProduct.length === 24
        ? rawProduct
        : null) ||
    item.productId ||
    null

  const productUrl = productId ? `/products/${productId}` : null

  // 2. Immutable Order Snapshot values with resilient fallbacks
  const name = item.name || (typeof rawProduct === 'object' ? rawProduct?.name : '') || 'Product'
  const brand = item.brand || (typeof rawProduct === 'object' ? rawProduct?.brand : '') || ''
  const sku = item.sku || (typeof rawProduct === 'object' ? rawProduct?.sku : '') || ''
  const weight =
    item.weight ||
    item.packSize ||
    item.unit ||
    (typeof rawProduct === 'object' ? rawProduct?.weight : '') ||
    ''

  const quantity = Number(item.quantity ?? item.orderedQuantity ?? 1)
  const sellingPrice = roundCurrency(
    Number(
      item.sellingPrice ??
        item.price ??
        (typeof rawProduct === 'object' ? rawProduct?.sellingPrice : 0) ??
        0,
    ),
  )
  const mrp = roundCurrency(
    Number(
      item.mrp ?? (typeof rawProduct === 'object' ? rawProduct?.mrp : sellingPrice) ?? sellingPrice,
    ),
  )
  const discountAmount = Math.max(0, roundCurrency(mrp - sellingPrice))
  const discountPercent =
    item.discount ?? (mrp > sellingPrice ? Math.round((discountAmount / mrp) * 100) : 0)

  const total = roundCurrency(Number(item.subtotal ?? quantity * sellingPrice))

  // 3. Image resolution using dedicated item snapshot
  const image = getProductImage(item)

  return (
    <article className="order-item">
      {/* Product Image Link */}
      {productUrl ? (
        <Link to={productUrl} className="order-item__image" aria-label={name}>
          <img
            src={image}
            alt={name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = '/placeholder-product.png'
            }}
          />
        </Link>
      ) : (
        <div className="order-item__image" aria-label={name}>
          <img
            src={image}
            alt={name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = '/placeholder-product.png'
            }}
          />
        </div>
      )}

      {/* Product Info */}
      <div className="order-item__content">
        <div className="order-item__top">
          <div>
            {productUrl ? (
              <Link to={productUrl} className="order-item__title">
                {name}
              </Link>
            ) : (
              <span className="order-item__title">{name}</span>
            )}

            {brand && <p className="order-item__brand">{brand}</p>}
          </div>

          <FiPackage className="order-item__icon" />
        </div>

        <div className="order-item__meta">
          <span>
            Qty:
            <strong> {quantity}</strong>
          </span>

          {weight && <span>{weight}</span>}

          {sku && <span>SKU: {sku}</span>}

          {discountPercent > 0 && (
            <span style={{ color: '#16a34a', background: '#dcfce7' }}>
              <FiCheck /> {discountPercent}% OFF
            </span>
          )}
        </div>
      </div>

      {/* Price Breakdown */}
      <div className="order-item__price">
        <div className="order-item__unit">
          <small>Unit Price</small>
          <Price amount={sellingPrice} />
        </div>

        <div className="order-item__total">
          <small>Subtotal</small>
          <Price amount={total} />
        </div>
      </div>
    </article>
  )
}

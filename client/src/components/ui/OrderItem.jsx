import { Link } from 'react-router-dom'
import { FiPackage } from 'react-icons/fi'
import { Price } from './Price'
import { getProductImage } from '../../utils/productImage'

export function OrderItem({ item }) {
  const product = item.product || {}

  const image = getProductImage(product)

  const quantity = item.quantity ?? 1

  const unitPrice = item.sellingPrice ?? product.sellingPrice ?? 0

  const total = quantity * unitPrice

  return (
    <article className="order-item">
      {/* Product Image */}

      <Link to={`/products/${product._id}`} className="order-item__image">
        <img src={image} alt={product.name} loading="lazy" />
      </Link>

      {/* Product Info */}

      <div className="order-item__content">
        <div className="order-item__top">
          <div>
            <Link to={`/products/${product._id}`} className="order-item__title">
              {product.name}
            </Link>

            <p className="order-item__brand">{product.brand}</p>
          </div>

          <FiPackage className="order-item__icon" />
        </div>

        <div className="order-item__meta">
          <span>
            Qty:
            <strong> {quantity}</strong>
          </span>

          {product.weight && <span>{product.weight}</span>}
        </div>
      </div>

      {/* Price */}

      <div className="order-item__price">
        <div className="order-item__unit">
          <small>Unit</small>

          <Price amount={unitPrice} />
        </div>

        <div className="order-item__total">
          <small>Total</small>

          <Price amount={total} />
        </div>
      </div>
    </article>
  )
}

import { Link, useNavigate } from 'react-router-dom'
import { FiArrowRight, FiTrash2 } from 'react-icons/fi'
import { useCart } from '../hooks/useCart'
import { useAuthStore } from '../stores/useAuthStore'
import { Button, Price, QuantitySelector } from '../components/ui'
import { formatCurrency } from '../utils/formatCurrency'
import { getProductImage } from '../utils/productImage'

export function CartPage() {
  const navigate = useNavigate()

  const {
    items,
    subtotal,
    discount,
    deliveryCharges,
    tax,
    grandTotal,
    itemCount,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart()

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout')
      return
    }

    navigate('/checkout')
  }

  if (items.length === 0) {
    return (
      <div className="shell page-section">
        <div className="cart-empty">
          <div className="cart-empty-card">
            <div className="cart-empty-icon">🛒</div>

            <p className="cart-empty-tag">UNIVERSAL WHOLESALE</p>

            <h1>Your cart is empty</h1>

            <p className="cart-empty-description">
              You haven&apos;t added any wholesale products yet. Browse our catalog and place your
              next bulk order in just a few clicks.
            </p>

            <div className="cart-empty-actions">
              <Button className="button--primary" to="/products">
                Browse Products
                <FiArrowRight />
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="shell page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR CART</p>
          <h1>Shopping Cart</h1>
        </div>

        <button className="button button--ghost" onClick={clearCart}>
          <FiTrash2 />
          Clear Cart
        </button>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {items.map(({ product, quantity }) => (
            <div className="cart-item" key={product._id}>
              <Link className="cart-item__media" to={`/products/${product._id}`}>
                <img src={getProductImage(product)} alt={product.name} loading="lazy" />
              </Link>

              <div className="cart-item__body">
                <Link className="cart-item__name" to={`/products/${product._id}`}>
                  {product.name}
                </Link>

                <div className="cart-item__meta">
                  <span>
                    Brand
                    <strong>{product.brand}</strong>
                  </span>

                  <span>
                    Pack
                    <strong>{product.weight}</strong>
                  </span>

                  <span>
                    Unit
                    <strong>
                      <Price amount={product.sellingPrice} />
                    </strong>
                  </span>
                </div>

                <div className="cart-item__footer">
                  <QuantitySelector
                    value={quantity}
                    onChange={(value) => updateQuantity(product._id, value)}
                  />

                  <div className="cart-item__total">
                    <span>Total</span>

                    <strong>
                      <Price amount={product.sellingPrice * quantity} />
                    </strong>
                  </div>
                </div>
              </div>

              <button
                className="cart-item__remove"
                onClick={() => removeItem(product._id)}
                aria-label={`Remove ${product.name}`}
              >
                <FiTrash2 />
              </button>
            </div>
          ))}
        </div>

        <aside className="cart-summary">
          <h2>Order Summary</h2>

          <div className="cart-summary__row">
            <span>Subtotal ({itemCount} items)</span>

            <span>{formatCurrency(subtotal)}</span>
          </div>

          {discount > 0 && (
            <div className="cart-summary__row cart-summary__row--positive">
              <span>Discount</span>

              <span>-{formatCurrency(discount)}</span>
            </div>
          )}

          <div className="cart-summary__row">
            <span>Delivery</span>

            <span>{deliveryCharges === 0 ? 'FREE' : formatCurrency(deliveryCharges)}</span>
          </div>

          <div className="cart-summary__row">
            <span>Tax</span>

            <span>{formatCurrency(tax)}</span>
          </div>

          <div className="cart-summary__total">
            <span>Grand Total</span>

            <span>{formatCurrency(grandTotal)}</span>
          </div>

          <div className="summary-features">
            <div className="summary-feature-item">
              <span className="summary-feature-icon">✓</span>
              <span>Cash on Delivery</span>
            </div>
            <div className="summary-feature-item">
              <span className="summary-feature-icon">✓</span>
              <span>Invoice Included</span>
            </div>
            <div className="summary-feature-item">
              <span className="summary-feature-icon">✓</span>
              <span>Email Confirmation</span>
            </div>
            <div className="summary-feature-item">
              <span className="summary-feature-icon">✓</span>
              <span>WhatsApp Confirmation</span>
            </div>
          </div>

          <Button className="button--primary button--full" onClick={handleCheckout}>
            Proceed to Checkout
            <FiArrowRight />
          </Button>
        </aside>
      </div>
    </div>
  )
}

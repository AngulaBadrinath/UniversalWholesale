import { useLocation, Navigate } from 'react-router-dom'
import {
  FiCheckCircle,
  FiPackage,
  FiTruck,
  FiMapPin,
  FiShoppingBag,
  FiArrowRight,
  FiPhone,
  FiMail,
} from 'react-icons/fi'

import { Button } from '../components/ui'
import { BRAND } from '../config/brand'
import { formatCurrency, roundCurrency } from '@/utils/formatCurrency'
import { formatDisplayPhone } from '../utils/phone'

import '../styles/pages/order-success.css'

export function OrderSuccessPage() {
  const { state } = useLocation()

  if (!state?.order) {
    return <Navigate to="/products" replace />
  }

  const { order } = state

  return (
    <div className="shell page-section order-success">
      {/* Success Header */}

      <section className="success-hero">
        <div className="success-icon">
          <FiCheckCircle />
        </div>

        <span className="success-badge">ORDER CONFIRMED</span>

        <h1>Order Placed Successfully!</h1>

        <p>
          Thank you for shopping with {BRAND.name}. Your order has been received and is being
          processed.
        </p>
      </section>

      {/* Main Layout */}

      <div className="order-success-layout">
        {/* LEFT */}

        <div className="order-success-main">
          {/* Order Information */}

          <section className="success-card">
            <h2>
              <FiPackage />
              Order Information
            </h2>

            <div className="info-grid">
              <div>
                <span>Order Number</span>
                <strong>{order.orderNumber}</strong>
              </div>

              <div>
                <span>Placed On</span>
                <strong>{new Date(order.createdAt).toLocaleString()}</strong>
              </div>

              <div>
                <span>Status</span>
                <strong className="status-pill">Confirmed</strong>
              </div>

              <div>
                <span>Estimated Delivery</span>
                <strong>1–2 Business Days</strong>
              </div>
            </div>
          </section>

          {/* Delivery */}

          <section className="success-card">
            <h2>
              <FiMapPin />
              Delivery Address
            </h2>

            <div className="address-card">
              <strong>{order.businessName}</strong>

              <p>{order.ownerName}</p>

              <p>{formatDisplayPhone(order.phone || order.shippingAddress?.phone)}</p>

              <p>{order.shippingAddress.line1}</p>

              {order.shippingAddress.line2 && <p>{order.shippingAddress.line2}</p>}

              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}
              </p>

              <p>
                {order.shippingAddress.pincode}
              </p>
            </div>
          </section>

          {/* Payment */}

          <section className="success-card">
            <h2>
              <FiShoppingBag />
              Payment
            </h2>

            <div className="payment-card">
              <h3>Cash on Delivery</h3>

              <p>Please pay the delivery partner once your order arrives.</p>
            </div>
          </section>

          {/* What's Next */}

          <section className="success-card">
            <h2>
              <FiTruck />
              What Happens Next?
            </h2>

            <ul className="timeline">
              <li className="completed">✓ Order Received</li>

              <li>○ Preparing your order</li>

              <li>○ Packed</li>

              <li>○ Out for Delivery</li>

              <li>○ Delivered</li>
            </ul>
          </section>
        </div>

        {/* RIGHT */}

        <aside className="order-summary-card">
          <h2>Order Summary</h2>

          {order.items.map((item, idx) => {
            const itemName = item.name || item.product?.name || 'Product'
            const itemPrice = Number(item.sellingPrice ?? item.price ?? item.product?.sellingPrice ?? 0)
            const itemQty = Number(item.quantity ?? 1)
            const itemKey =
              item.sku ||
              (typeof item.product === 'object' ? item.product?._id : item.product) ||
              item._id ||
              idx

            return (
              <div className="summary-item" key={itemKey}>
                <span>
                  {itemName} × {itemQty}
                </span>

                <span>{formatCurrency(roundCurrency(itemPrice * itemQty))}</span>
              </div>
            )
          })}

          <div className="summary-row">
            <span>Subtotal</span>

            <span>{formatCurrency(order.subtotal)}</span>
          </div>

          {order.discountAmount > 0 && (
            <div className="summary-row positive">
              <span>Discount</span>

              <span>-{formatCurrency(order.discountAmount)}</span>
            </div>
          )}

          <div className="summary-row">
            <span>Delivery</span>

            <span>{order.deliveryCharges === 0 ? 'FREE' : formatCurrency(order.deliveryCharges)}</span>
          </div>

          <div className="summary-total">
            <span>Total Paid</span>

            <span>{formatCurrency(order.grandTotal ?? order.total ?? 0)}</span>
          </div>

          <div className="success-actions">
            <Button to="/orders" className="button--primary button--full">
              View My Orders
              <FiArrowRight />
            </Button>

            <Button to="/products" className="button--soft button--full">
              Continue Shopping
            </Button>
          </div>
        </aside>
      </div>

      {/* Contact */}

      <section className="support-card">
        <h2>Need Help?</h2>

        <p>If you have any questions about your order, contact our support team.</p>

        <div className="support-links">
          <a href="tel:+15550123456">
            <FiPhone />
            +1 (555) 012-3456
          </a>

          <a href="mailto:support@universalwholesale.com">
            <FiMail />
            support@universalwholesale.com
          </a>
        </div>
      </section>
    </div>
  )
}

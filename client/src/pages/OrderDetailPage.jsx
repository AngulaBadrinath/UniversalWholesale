import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'

import {
  FiArrowLeft,
  FiCheck,
  FiDownload,
  FiRefreshCw,
  FiZoomIn,
  FiExternalLink,
} from 'react-icons/fi'

import { useOrder } from '../hooks/useOrders'
import { useCart } from '../hooks/useCart'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Badge, Button, ErrorState, PageSkeleton, Modal } from '../components/ui'
import { formatDisplayPhone } from '../utils/phone'
import { OrderItem } from '../components/ui/OrderItem'
import { OrderTimeline } from '../components/ui/OrderTimeline'
import { ordersApi } from '../services/api'
import { formatCurrency } from '@/utils/formatCurrency'
import { BRAND } from '../config/brand'
import { STATUS_LABELS, STATUS_STEPS } from '../constants/orderStatus'
import '../styles/pages/order-detail.css'

export function OrderDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const queryClient = useQueryClient()
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [showCancel, setShowCancel] = useState(false)
  const [cancelReason, setCancelReason] = useState('')

  const { addItem, clearCart } = useCart()

  const { data, isLoading, isError, refetch } = useOrder(id)

  const [showSuccessBanner, setShowSuccessBanner] = useState(false)

  useEffect(() => {
    try {
      const last = localStorage.getItem('universal-wholesale-last-order')
      if (last && last === id) {
        setShowSuccessBanner(true)
        localStorage.removeItem('universal-wholesale-last-order')
        setTimeout(() => setShowSuccessBanner(false), 3500)
      }
    } catch {
      /* ignore malformed storage */
    }
  }, [id])

  const cancelMutation = useMutation({
    mutationFn: (reason) => ordersApi.cancel(id, reason),
    onSuccess: () => {
      setShowCancel(false)
      setCancelReason('')
      toast.success('Order cancelled')
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['order', id] })
    },
    onError: (err) => toast.error(err.message || 'Unable to cancel order. Please try again.'),
  })

  if (isLoading) return <PageSkeleton rows={4} />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const order = data
  const currentStepIndex = STATUS_STEPS.indexOf(order.status)

  const handleReorder = () => {
    if (!order?.items?.length) return

    clearCart()

    order.items.forEach((item) => {
      const productObj =
        typeof item.product === 'object' && item.product !== null
          ? item.product
          : {
              _id: item.product || item.productId,
              name: item.name,
              images: [item.image || item.imageUrl],
              brand: item.brand,
              weight: item.weight,
              sku: item.sku,
              sellingPrice: item.sellingPrice,
              mrp: item.mrp,
              stock: 99,
            }

      if (productObj._id) {
        addItem(productObj, item.quantity || 1)
      }
    })

    navigate('/cart')
  }

  return (
    <div className="shell page-section order-detail-page">
      <header className="order-detail-header">
        <div className="order-detail-header__left">
          <Link to="/orders" className="button button--ghost">
            <FiArrowLeft />
            Back to Orders
          </Link>

          <div className="order-detail-header__info">
            <p className="eyebrow">ORDER DETAILS</p>

            <h1>Order #{order.orderNumber}</h1>

            <p className="order-detail-header__date">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="order-detail-header__right">
          <Badge>{STATUS_LABELS[order.status] || order.status}</Badge>
        </div>
      </header>

      <section className="order-actions">
        <Button className="button--secondary" onClick={() => window.print()}>
          <FiDownload aria-hidden="true" />
          Download Invoice
        </Button>

        <Button className="button--primary" onClick={handleReorder}>
          <FiRefreshCw aria-hidden="true" />
          Reorder
        </Button>
      </section>

      {showSuccessBanner && (
        <div className="order-success-banner">
          <div className="order-success-banner__content">
            <div className="order-success-banner__icon">
              <FiCheck />
            </div>
            <div>
              <h3>Order confirmed</h3>
              <p>Your order is confirmed and is being processed.</p>
            </div>
          </div>
          <div className="order-success-confetti" aria-hidden="true">
            <span style={{ '--i': 0 }} className="confetti">
              🎉
            </span>
            <span style={{ '--i': 1 }} className="confetti">
              ✨
            </span>
            <span style={{ '--i': 2 }} className="confetti">
              🎊
            </span>
          </div>
        </div>
      )}

      {/* Tracking timeline */}
      {order.status !== 'cancelled' && (
        <div className="tracking-timeline" aria-label="Order tracking">
          {STATUS_STEPS.map((step, index) => {
            const isDone = index <= currentStepIndex
            const isCurrent = index === currentStepIndex
            return (
              <div
                className={`tracking-step ${isDone ? 'tracking-step--done' : ''} ${isCurrent ? 'tracking-step--current' : ''}`.trim()}
                key={step}
              >
                <span className="tracking-step__dot">
                  {isDone ? <FiCheck aria-hidden="true" /> : null}
                </span>
                <span className="tracking-step__label">{STATUS_LABELS[step]}</span>
              </div>
            )
          })}
        </div>
      )}

      {order.status === 'cancelled' && (
        <div className="alert alert--error">
          This order was cancelled. {order.cancelReason ? `Reason: ${order.cancelReason}` : ''}
        </div>
      )}

      <div id="invoice-print">
        {/* Invoice Header (Visible only while printing) */}

        <div className="invoice-header">
          <h1>{BRAND.name}</h1>

          <p>Wholesale Order Invoice</p>

          <p>Order #{order.orderNumber}</p>

          <p>{new Date(order.createdAt).toLocaleString()}</p>
        </div>

        <div className="order-detail-layout">
          {/* LEFT COLUMN */}

          <div className="order-detail-main">
            {/* Products */}

            <section className="order-card">
              <h2 className="order-card__title">Products ({order.items.length})</h2>

              <div className="order-items">
                {order.items.map((item) => (
                  <OrderItem key={item.product || item._id} item={item} />
                ))}
              </div>
            </section>

            {/* Timeline */}

            <section className="order-card">
              <OrderTimeline status={order.status} />
            </section>

            {/* Delivery Address */}

            <section className="order-card">
              <h2>Delivery Address</h2>

              <p>
                <strong>
                  {order.shippingAddress?.businessName || order.shippingAddress?.fullName}
                </strong>

                {order.shippingAddress?.ownerName && ` • ${order.shippingAddress.ownerName}`}
              </p>

              <p>
                {formatDisplayPhone(order.shippingAddress?.phone)}

                {order.shippingAddress?.email && ` • ${order.shippingAddress.email}`}
              </p>

              <p>
                {order.shippingAddress?.line1}
                {order.shippingAddress?.line2 ? `, ${order.shippingAddress.line2}` : ''},{' '}
                {order.shippingAddress?.city}, {order.shippingAddress?.state}
                {' — '}
                {order.shippingAddress?.pincode}
              </p>

              {order.shippingAddress?.deliveryNotes && (
                <p>
                  <strong>Delivery Notes:</strong> {order.shippingAddress.deliveryNotes}
                </p>
              )}

              {order.deliveryImageUrl && (
                <div style={{ marginTop: '12px' }}>
                  <p><strong>Reference Image:</strong></p>
                  <div
                    className="admin-delivery-image-thumbnail-container"
                    style={{ marginTop: '6px', maxWidth: '200px' }}
                    onClick={() => setLightboxOpen(true)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setLightboxOpen(true)
                      }
                    }}
                    aria-label="View full delivery reference image"
                  >
                    <img
                      src={order.deliveryImageUrl}
                      alt="Delivery reference"
                      className="admin-delivery-image-thumbnail"
                      loading="lazy"
                    />
                    <div className="admin-delivery-image-overlay">
                      <FiZoomIn aria-hidden="true" />
                      <span>Click to view full image</span>
                    </div>
                  </div>

                  <Modal
                    open={lightboxOpen}
                    onClose={() => setLightboxOpen(false)}
                    title="Delivery Reference Image"
                    size="lg"
                  >
                    <div className="admin-lightbox-content">
                      <div className="admin-lightbox-image-wrap">
                        <img
                          src={order.deliveryImageUrl}
                          alt="Delivery reference full view"
                          className="admin-lightbox-image"
                        />
                      </div>
                      <div className="admin-lightbox-footer">
                        <a
                          href={order.deliveryImageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="button button--ghost button--sm"
                        >
                          <FiExternalLink aria-hidden="true" />
                          <span>Open in new tab</span>
                        </a>
                      </div>
                    </div>
                  </Modal>
                </div>
              )}
            </section>

            {/* Delivery Location */}

            {order.location?.latitude && order.location?.longitude && (
              <section className="order-card">
                <h2>Delivery Location</h2>

                <div className="map-link">
                  <p>
                    Lat: {order.location.latitude.toFixed(6)}
                    {' , '}
                    Lng: {order.location.longitude.toFixed(6)}
                  </p>

                  <p>{order.location.address}</p>

                  <a
                    className="button button--soft button--sm"
                    href={`https://www.google.com/maps?q=${order.location.latitude},${order.location.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open in Google Maps
                  </a>
                </div>
              </section>
            )}
          </div>

          {/* RIGHT COLUMN */}

          <aside className="checkout-summary">
            {/* Order Summary */}

            <section className="order-card">
              <h2>Order Summary</h2>

              <div className="checkout-summary__row">
                <span>Subtotal</span>

                <span>{formatCurrency(order.subtotal)}</span>
              </div>

              {order.discountAmount > 0 && (
                <div className="checkout-summary__row checkout-summary__row--positive">
                  <span>Discount</span>

                  <span>-{formatCurrency(order.discountAmount)}</span>
                </div>
              )}

              <div className="checkout-summary__row">
                <span>Delivery</span>

                <span>
                  {order.deliveryCharges === 0 ? 'FREE' : formatCurrency(order.deliveryCharges)}
                </span>
              </div>

              <div className="checkout-summary__total">
                <span>Total</span>

                <span>{formatCurrency(order.grandTotal)}</span>
              </div>
            </section>

            {/* Payment */}

            <section className="order-card">
              <h2>Payment</h2>

              <div className="checkout-summary__row">
                <span>Method</span>

                <span>Cash on Delivery</span>
              </div>
            </section>

            {/* Cancel Order */}

            {['pending', 'confirmed'].includes(order.status) && (
              <section className="order-card">
                {!showCancel ? (
                  <Button
                    className="button--danger button--full"
                    onClick={() => setShowCancel(true)}
                  >
                    Cancel Order
                  </Button>
                ) : (
                  <div>
                    <textarea
                      className="field__input"
                      placeholder="Reason for cancellation"
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      rows={3}
                    />

                    <div className="cancel-order__actions">
                      <Button
                        className="button--danger button--sm"
                        onClick={() => cancelMutation.mutate(cancelReason)}
                        disabled={!cancelReason || cancelMutation.isPending}
                      >
                        {cancelMutation.isPending ? 'Cancelling...' : 'Confirm Cancel'}
                      </Button>

                      <Button
                        className="button--ghost button--sm"
                        onClick={() => setShowCancel(false)}
                      >
                        Keep Order
                      </Button>
                    </div>
                  </div>
                )}
              </section>
            )}
          </aside>
        </div>

        {/* Invoice Footer (Visible only while printing) */}

        <div className="invoice-footer">
          <p>Thank you for choosing {BRAND.name}.</p>

          <p>This invoice was generated electronically.</p>
        </div>
      </div>
    </div>
  )
}

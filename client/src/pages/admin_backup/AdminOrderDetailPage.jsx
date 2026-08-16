import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { FiArrowLeft } from 'react-icons/fi'
import { adminApi } from '../services/api'
import { PageSkeleton, ErrorState, Badge, Input } from '../components/ui'
import { formatCurrency } from '../components/ui/Price'
import { STATUS_LABELS, STATUS_STEPS, ORDER_STATUS } from '../constants/orderStatus'

const STATUS_BADGE_CLASS = {
  [ORDER_STATUS.PENDING]: 'admin-badge--pending',
  [ORDER_STATUS.CONFIRMED]: 'admin-badge--confirmed',
  [ORDER_STATUS.PREPARING]: 'admin-badge--preparing',
  [ORDER_STATUS.READY_FOR_DELIVERY]: 'admin-badge--ready_for_delivery',
  [ORDER_STATUS.DELIVERED]: 'admin-badge--delivered',
  [ORDER_STATUS.CANCELLED]: 'admin-badge--cancelled',
}

const NEXT_STATUS = {
  [ORDER_STATUS.PENDING]: [ORDER_STATUS.CONFIRMED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.CONFIRMED]: [ORDER_STATUS.PREPARING, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.PREPARING]: [ORDER_STATUS.READY_FOR_DELIVERY],
  [ORDER_STATUS.READY_FOR_DELIVERY]: [ORDER_STATUS.DELIVERED],
  [ORDER_STATUS.DELIVERED]: [],
  [ORDER_STATUS.CANCELLED]: [],
}

export function AdminOrderDetailPage() {
  const { id } = useParams()
  const queryClient = useQueryClient()
  const [statusNote, setStatusNote] = useState('')

  const { data: order, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'order', id],
    queryFn: () => adminApi.orders.getById(id).then((res) => res.data.data.order),
    enabled: Boolean(id),
    staleTime: 60_000,
  })

  const statusMutation = useMutation({
    mutationFn: ({ status, note }) => adminApi.orders.updateStatus(id, status, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'order', id] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] })
      setStatusNote('')
    },
  })

  const handleStatusChange = (e) => {
    const newStatus = e.target.value
    if (newStatus) {
      statusMutation.mutate({ status: newStatus, note: statusNote })
    }
  }

  if (isLoading) return <PageSkeleton rows={4} />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const currentStepIndex = STATUS_STEPS.indexOf(order.status)
  const allowedNext = NEXT_STATUS[order.status] || []

  return (
    <div className="shell page-section">
      <Link className="button button--ghost button--sm" to="/admin/orders">
        <FiArrowLeft aria-hidden="true" /> Back to orders
      </Link>

      <div className="page-heading">
        <div>
          <p className="eyebrow">ORDER</p>
          <h1>Order #{order.orderNumber}</h1>
        </div>
        <Badge className={STATUS_BADGE_CLASS[order.status] || ''}>
          {STATUS_LABELS[order.status] || order.status}
        </Badge>
      </div>

      {order.status !== ORDER_STATUS.CANCELLED && (
        <div className="tracking-timeline" aria-label="Order tracking">
          {STATUS_STEPS.map((step, index) => {
            const isDone = index < currentStepIndex
            const isCurrent = index === currentStepIndex
            return (
              <div
                className={`tracking-step ${isDone ? 'tracking-step--done' : ''} ${isCurrent ? 'tracking-step--current' : ''}`.trim()}
                key={step}
              >
                <span className="tracking-step__dot">{isDone ? '✓' : ''}</span>
                <span className="tracking-step__label">{STATUS_LABELS[step]}</span>
              </div>
            )
          })}
        </div>
      )}

      <div className="checkout-section">
        <h2>Update status</h2>
        <div className="admin-filters">
          <select
            className="field__input"
            value=""
            onChange={handleStatusChange}
            disabled={statusMutation.isPending || allowedNext.length === 0}
          >
            <option value="" disabled>
              {allowedNext.length === 0 ? 'No further actions' : 'Select next status'}
            </option>
            {allowedNext.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          {allowedNext.length > 0 && (
            <Input
              placeholder="Note (optional)"
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              disabled={statusMutation.isPending}
            />
          )}
          {statusMutation.isPending && <span>Updating…</span>}
        </div>
      </div>

      <div className="order-detail-layout">
        <div className="order-detail-main">
          <section className="checkout-section">
            <h2>Items</h2>
            {order.items.map((item) => (
              <div className="order-item" key={item._id || item.product}>
                <img src={item.image} alt={item.name} loading="lazy" />
                <div>
                  <strong>{item.name}</strong>
                  <p>
                    {item.weight} • {item.brand}
                  </p>
                  <p>Qty: {item.quantity}</p>
                </div>
                <span>{formatCurrency(item.sellingPrice * item.quantity)}</span>
              </div>
            ))}
          </section>

          <section className="checkout-section">
            <h2>Customer</h2>
            <p>
              <strong>{order.shippingAddress?.ownerName || order.user?.name || 'N/A'}</strong>
            </p>
            <p>{order.shippingAddress?.phone || order.user?.phone || 'N/A'}</p>
            <p>{order.shippingAddress?.email || order.user?.email || 'N/A'}</p>
          </section>

          <section className="checkout-section">
            <h2>Delivery address</h2>
            <p>
              <strong>{order.shippingAddress?.businessName || order.shippingAddress?.ownerName}</strong>
            </p>
            <p>{order.shippingAddress?.line1}</p>
            <p>
              {order.shippingAddress?.city}, {order.shippingAddress?.state} — {order.shippingAddress?.pincode}
            </p>
            {order.shippingAddress?.deliveryNotes && <p><strong>Delivery notes:</strong> {order.shippingAddress.deliveryNotes}</p>}
          </section>

          {order.location?.latitude && order.location?.longitude && (
            <section className="checkout-section">
              <h2>Delivery location</h2>
              <div className="map-link">
                <p>
                  Lat: {order.location.latitude.toFixed(6)}, Lng: {order.location.longitude.toFixed(6)}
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

          {order.statusHistory?.length > 0 && (
            <section className="checkout-section">
              <h2>Status history</h2>
              <div className="status-history">
                {order.statusHistory.map((h, i) => (
                  <div className="status-history__item" key={i}>
                    <span>{STATUS_LABELS[h.status] || h.status}</span>
                    <span>{new Date(h.at).toLocaleString('en-IN')}</span>
                    {h.note && <p>{h.note}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="checkout-summary">
          <h2>Summary</h2>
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
            <span>{order.deliveryCharges === 0 ? 'FREE' : formatCurrency(order.deliveryCharges)}</span>
          </div>
          <div className="checkout-summary__row">
            <span>Tax</span>
            <span>{formatCurrency(order.tax)}</span>
          </div>
          <div className="checkout-summary__total">
            <span>Total</span>
            <span>{formatCurrency(order.grandTotal)}</span>
          </div>
          <div className="checkout-summary__row">
            <span>Payment</span>
            <span>Cash on Delivery</span>
          </div>
        </aside>
      </div>
    </div>
  )
}

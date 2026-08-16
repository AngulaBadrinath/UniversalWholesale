import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import {
  OrderHeader,
  OrderActions,
  OrderTimeline,
  OrderCustomerCard,
  OrderAddressCard,
  OrderSummaryCard,
  OrderProductsTable,
  UpdateStatusModal,
} from '../components/admin/orders'

import { ErrorState, Button, PageSkeleton } from '../components/ui'

import { adminApi } from '../services/api/admin.api'
import { printInvoice } from '../utils/printInvoice'

export function AdminOrderDetailPage() {
  const { id } = useParams()

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [statusModal, setStatusModal] = useState(false)

  const loadOrder = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const { data } = await adminApi.orders.getById(id)

      setOrder(data.data.order)
    } catch (err) {
      setError(err.message || 'Unable to load order')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadOrder()
  }, [loadOrder])

  if (loading) {
    return (
      <div className="admin-page">
        <PageSkeleton rows={6} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="admin-page">
        <ErrorState title="Could not load order" description={error} onRetry={loadOrder} />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="admin-page">
        <h2>Order not found</h2>
      </div>
    )
  }

  return (
    <div className="admin-page">
      <OrderHeader order={order} />

      <OrderActions order={order} onStatus={() => setStatusModal(true)} onPrint={printInvoice} />

      <div className="admin-order-layout">
        {/* LEFT */}

        <div>
          <OrderTimeline
            status={order.status}
            history={order.statusHistory}
            notes={order.notes}
          />

          <div style={{ height: 24 }} />

          <OrderCustomerCard order={order} />

          <div style={{ height: 24 }} />

          <OrderAddressCard order={order} />
        </div>

        {/* RIGHT */}

        <div className="admin-order-right">
          <OrderProductsTable order={order} />

          <OrderSummaryCard order={order} />

          <div style={{ height: 24 }} />

          <div className="admin-actions">
            <Button className="button--soft" onClick={loadOrder}>
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <UpdateStatusModal
        open={statusModal}
        order={order}
        onClose={() => setStatusModal(false)}
        onUpdated={loadOrder}
      />
    </div>
  )
}

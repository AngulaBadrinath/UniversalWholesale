import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FiMail, FiMessageCircle } from 'react-icons/fi'

import {
  CustomerHeader,
  CustomerProfileCard,
  CustomerSummaryCard,
  CustomerOrderHistory,
} from '../components/admin/customers'

import { Button, ErrorState, PageSkeleton } from '../components/ui'
import { adminApi } from '../services/api/admin.api'
import { toWhatsAppNumber } from '../utils/phone'

export function AdminCustomerDetailPage() {
  const { id } = useParams()

  const [customer, setCustomer] = useState(null)
  const [orders, setOrders] = useState([])
  const [summary, setSummary] = useState({
    totalOrders: 0,
    totalSpent: 0,
    averageOrderValue: 0,
    lastOrderDate: null,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const [resCustomer, resOrders] = await Promise.all([
        adminApi.customers.getById(id),
        adminApi.customers.getOrders(id),
      ])

      setCustomer(resCustomer.data.data.customer)
      setOrders(resOrders.data.data.orders)
      setSummary(resOrders.data.data.summary)
    } catch (err) {
      setError(err?.message || 'Failed to load customer details')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadData()
  }, [loadData])

  async function handleToggleStatus() {
    try {
      await adminApi.customers.toggleStatus(id)
      toast.success(customer.isActive ? 'Customer deactivated' : 'Customer activated')
      loadData()
    } catch (err) {
      toast.error(err?.message || 'Failed to update customer status')
    }
  }

  async function handleResetPassword() {
    try {
      await adminApi.customers.resetPassword(id)
      toast.success('Password reset link sent to customer email')
    } catch (err) {
      toast.error(err?.message || 'Failed to send password reset')
    }
  }

  if (loading) {
    return (
      <div className="admin-page">
        <PageSkeleton rows={6} />
      </div>
    )
  }

  if (error || !customer) {
    return (
      <div className="admin-page">
        <ErrorState
          title="Failed to Load Customer"
          description={error || 'Customer not found'}
          onRetry={loadData}
        />
      </div>
    )
  }

  const normalized = {
    ...customer,
    orders,
    totalSpent: summary.totalSpent,
  }

  const waPhone = toWhatsAppNumber(customer.phone)

  return (
    <div className="admin-page">
      <CustomerHeader customer={normalized} />

      <div className="admin-actions">
        {customer.email && (
          <Button className="button--soft" as="a" href={`mailto:${customer.email}`}>
            <FiMail />
            Email
          </Button>
        )}

        {waPhone && (
          <Button className="button--soft" as="a" href={`https://wa.me/${waPhone}`} target="_blank">
            <FiMessageCircle />
            WhatsApp
          </Button>
        )}

        <Button
          className={customer.isActive ? 'button--soft' : 'button--primary'}
          onClick={handleToggleStatus}
        >
          {customer.isActive ? 'Disable Customer' : 'Enable Customer'}
        </Button>

        <Button className="button--soft" onClick={handleResetPassword}>
          Reset Password
        </Button>
      </div>

      <div className="admin-order-layout">
        <div>
          <CustomerProfileCard customer={normalized} />

          <div style={{ height: 24 }} />

          <div className="admin-card">
            <div className="admin-card__body">
              <p>
                <strong>Account status:</strong>{' '}
                {customer.isActive ? 'Active' : 'Deactivated'}
              </p>
              <p>
                <strong>Member since:</strong>{' '}
                {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : '-'}
              </p>
            </div>
          </div>
        </div>

        <div className="admin-order-right">
          <CustomerSummaryCard customer={normalized} />

          <CustomerOrderHistory customer={normalized} />
        </div>
      </div>
    </div>
  )
}

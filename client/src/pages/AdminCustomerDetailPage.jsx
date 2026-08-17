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

export function AdminCustomerDetailPage() {
  const { id } = useParams()

  const [customer, setCustomer] = useState(null)
  const [orders, setOrders] = useState([])
  const [summary, setSummary] = useState({ totalOrders: 0, totalSpent: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const loadCustomer = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const { data } = await adminApi.customers.getById(id)

      setCustomer(data.data.customer)
      setOrders(data.data.orders)
      setSummary(data.data.summary)
    } catch (err) {
      setError(err.message || 'Unable to load customer')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadCustomer()
  }, [loadCustomer])

  async function handleToggleStatus() {
    if (!customer) return

    setBusy(true)

    try {
      const { data } = await adminApi.customers.toggleStatus(customer._id)

      toast.success(data.message || 'Customer status updated')

      await loadCustomer()
    } catch (err) {
      // Surface the error through the retry-able state
      setError(err.message || 'Unable to update customer status')
    } finally {
      setBusy(false)
    }
  }

  async function handleResetPassword() {
    if (!customer) return

    setBusy(true)

    try {
      const { data } = await adminApi.customers.resetPassword(customer._id)

      toast.success(data.message || 'Password reset link sent')

      await loadCustomer()
      return data
    } catch (err) {
      setError(err.message || 'Unable to send password reset link')
    } finally {
      setBusy(false)
    }
  }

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
        <ErrorState title="Could not load customer" description={error} onRetry={loadCustomer} />
      </div>
    )
  }

  if (!customer) {
    return (
      <div className="admin-page">
        <h2>Customer not found</h2>
      </div>
    )
  }

  const normalized = {
    ...customer,
    orders,
    totalSpent: summary.totalSpent,
  }

  let phone = customer.phone?.replace(/\D/g, '') || ''
  if (phone.length === 10) phone = `1${phone}`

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

        {phone && (
          <Button className="button--soft" as="a" href={`https://wa.me/${phone}`} target="_blank">
            <FiMessageCircle />
            WhatsApp
          </Button>
        )}

        <Button
          className={customer.isActive ? 'button--soft' : 'button--primary'}
          onClick={handleToggleStatus}
          loading={busy}
        >
          {customer.isActive ? 'Disable Customer' : 'Enable Customer'}
        </Button>

        <Button className="button--soft" onClick={handleResetPassword} loading={busy}>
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

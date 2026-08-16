import { useCallback, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'

import { adminApi } from '../../services/api/admin.api'
import { useDebounce } from '../useDebounce'

const PAGE_SIZE = 20

export function useAdminCustomers() {
  const [customers, setCustomers] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  // Tracks the customer currently being toggled / reset so rows can show a busy state
  const [busyAction, setBusyAction] = useState({ type: null, id: null })

  const requestIdRef = useRef(0)

  const debouncedSearch = useDebounce(search, 400)

  function changeSearch(value) {
    setSearch(value)
    setPage(1)
  }

  const loadCustomers = useCallback(async () => {
    setLoading(true)
    setError(null)

    const requestId = ++requestIdRef.current

    try {
      const { data } = await adminApi.customers.list({
        page,
        limit: PAGE_SIZE,
        q: debouncedSearch || undefined,
      })

      if (requestId !== requestIdRef.current) return

      setCustomers(data.data.customers)
      setPagination(data.data.pagination)
    } catch (err) {
      if (requestId !== requestIdRef.current) return

      setError(err.message || 'Unable to load customers')
    } finally {
      if (requestId === requestIdRef.current) setLoading(false)
    }
  }, [page, debouncedSearch])

  useEffect(() => {
    loadCustomers()
  }, [loadCustomers])

  async function toggleStatus(customer) {
    setBusyAction({ type: 'toggle', id: customer._id })

    try {
      const { data } = await adminApi.customers.toggleStatus(customer._id)

      toast.success(data.message || 'Customer status updated')

      await loadCustomers()
    } catch (err) {
      toast.error(err.message || 'Unable to update customer status')
    } finally {
      setBusyAction({ type: null, id: null })
    }
  }

  async function resetPassword(customer) {
    setBusyAction({ type: 'reset', id: customer._id })

    try {
      const { data } = await adminApi.customers.resetPassword(customer._id)

      toast.success(data.message || 'Password reset link sent')
    } catch (err) {
      toast.error(err.message || 'Unable to send password reset link')
    } finally {
      setBusyAction({ type: null, id: null })
    }
  }

  const now = Date.now()
  const monthAgo = new Date(now - 30 * 24 * 60 * 60 * 1000)

  return {
    customers,
    loading,
    error,
    reload: loadCustomers,
    busyAction,

    totalCustomers: pagination.total,
    activeCustomers: customers.filter((c) => c.isActive).length,
    deactivatedCustomers: customers.filter((c) => !c.isActive).length,
    newCustomers: customers.filter((c) => new Date(c.createdAt) > monthAgo).length,

    search,
    setSearch: changeSearch,

    page,
    setPage,
    pages: pagination.pages,

    toggleStatus,
    resetPassword,
  }
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'

import { adminApi } from '../../services/api/admin.api'
import { useDebounce } from '../useDebounce'
import { ORDER_STATUS } from '../../constants/orderStatus'

const PAGE_SIZE = 20

function readCounts(statusCounts = {}) {
  return {
    total: Object.values(statusCounts).reduce((sum, count) => sum + count, 0),
    pending: statusCounts[ORDER_STATUS.PENDING] || 0,
    delivered: statusCounts[ORDER_STATUS.DELIVERED] || 0,
    cancelled: statusCounts[ORDER_STATUS.CANCELLED] || 0,
  }
}

export function useAdminOrders() {
  const [orders, setOrders] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [statusCounts, setStatusCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)

  const requestIdRef = useRef(0)

  const debouncedSearch = useDebounce(search, 400)

  function changeSearch(value) {
    setSearch(value)
    setPage(1)
  }

  function changeStatus(value) {
    setStatus(value)
    setPage(1)
  }

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError(null)

    const requestId = ++requestIdRef.current

    try {
      const { data } = await adminApi.orders.list({
        page,
        limit: PAGE_SIZE,
        q: debouncedSearch || undefined,
        status: status === 'all' ? undefined : status,
      })

      if (requestId !== requestIdRef.current) return

      setOrders(data.data.orders)
      setPagination(data.data.pagination)
      setStatusCounts(data.data.statusCounts ?? {})
    } catch (err) {
      if (requestId !== requestIdRef.current) return

      setError(err.message || 'Unable to load orders')
    } finally {
      if (requestId === requestIdRef.current) setLoading(false)
    }
  }, [page, debouncedSearch, status])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  const counts = useMemo(() => readCounts(statusCounts), [statusCounts])

  async function updateStatus(orderId, nextStatus, note) {
    const { data } = await adminApi.orders.updateStatus(orderId, nextStatus, note)

    await loadOrders()

    toast.success('Order status updated & customer notified')

    return data
  }

  return {
    orders,
    loading,
    error,
    reload: loadOrders,

    totalOrders: counts.total,
    pendingOrders: counts.pending,
    deliveredOrders: counts.delivered,
    cancelledOrders: counts.cancelled,

    search,
    setSearch: changeSearch,

    status,
    setStatus: changeStatus,

    page,
    setPage,
    pages: pagination.pages,
    total: pagination.total,

    updateStatus,
  }
}

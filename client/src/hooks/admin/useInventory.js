import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'

import { adminApi } from '../../services/api/admin.api'
import { useDebounce } from '../useDebounce'
import { roundCurrency } from '../../utils/formatCurrency'

const PAGE_SIZE = 100

export function useInventory() {
  const [inventory, setInventory] = useState([])
  const [total, setTotal] = useState(0)
  const [alerts, setAlerts] = useState({ lowStock: [], outOfStock: [] })
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [stockFilter, setStockFilter] = useState('all')

  const requestIdRef = useRef(0)

  const debouncedSearch = useDebounce(search, 400)

  const loadInventory = useCallback(async () => {
    setLoading(true)
    setError(null)

    const requestId = ++requestIdRef.current

    try {
      const categoryId =
        category !== 'all'
          ? categories.find((item) => item.slug === category)?._id
          : undefined

      const [productsResponse, alertsResponse] = await Promise.all([
        adminApi.products.list({
          page: 1,
          limit: PAGE_SIZE,
          q: debouncedSearch || undefined,
          category: categoryId || undefined,
          lowStock: stockFilter === 'low' ? 'true' : undefined,
          outOfStock: stockFilter === 'out' ? 'true' : undefined,
        }),
        adminApi.inventory.alerts(),
      ])

      if (requestId !== requestIdRef.current) return

      setInventory(productsResponse.data.data.products)
      setTotal(productsResponse.data.data.pagination.total)
      setAlerts(alertsResponse.data.data)
    } catch (err) {
      if (requestId !== requestIdRef.current) return

      setError(err.message || 'Unable to load inventory')
    } finally {
      if (requestId === requestIdRef.current) setLoading(false)
    }
  }, [category, debouncedSearch, stockFilter, categories])

  useEffect(() => {
    loadInventory()
  }, [loadInventory])

  // Category options are loaded once from the backend
  useEffect(() => {
    let mounted = true

    async function loadCategories() {
      try {
        const { data } = await adminApi.categories.list()

        if (mounted) setCategories(data.data.categories)
      } catch {
        if (mounted) setCategories([])
      }
    }

    loadCategories()

    return () => {
      mounted = false
    }
  }, [])

  function changeSearch(value) {
    setSearch(value)
  }

  function changeCategory(value) {
    setCategory(value)
  }

  function changeStockFilter(value) {
    setStockFilter(value)
  }

  async function updateStock(productId, stock) {
    const { data } = await adminApi.products.update(productId, { stock })

    const updated = data.data.product

    setInventory((current) => current.map((item) => (item._id === updated._id ? updated : item)))

    toast.success(`${updated.name} stock updated to ${updated.stock} units`)

    await loadInventory()

    return updated
  }

  const lowStock = alerts.lowStock?.length ?? 0
  const outOfStock = alerts.outOfStock?.length ?? 0

  const inventoryValue = useMemo(
    () =>
      roundCurrency(
        inventory.reduce(
          (sum, p) => sum + (Number(p.stock) || 0) * (Number(p.sellingPrice) || 0),
          0,
        ),
      ),
    [inventory],
  )

  return {
    inventory,
    loading,
    error,
    reload: loadInventory,

    totalProducts: total,
    lowStock,
    outOfStock,
    inventoryValue,

    search,
    setSearch: changeSearch,

    category,
    setCategory: changeCategory,

    stockFilter,
    setStockFilter: changeStockFilter,

    categories,

    updateStock,
  }
}

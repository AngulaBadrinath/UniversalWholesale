import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiPackage, FiSearch } from 'react-icons/fi'

import { Input, EmptyState, ErrorState, PageSkeleton } from '../components/ui'
import { OrderCard } from '../components/ui/OrderCard'
import { Button } from '../components/ui/Button'
import { useOrders } from '../hooks/useOrders'
import { useCart } from '../hooks/useCart'
import { useDebounce } from '../hooks/useDebounce'

const STATUS_OPTIONS = [
  { value: '', label: 'All Orders' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready_for_delivery', label: 'Ready for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'amount_high', label: 'Highest Amount' },
  { value: 'amount_low', label: 'Lowest Amount' },
]

export function OrdersPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [sort, setSort] = useState('newest')
  const debouncedSearch = useDebounce(search, 300)

  const navigate = useNavigate()

  const { addItem, clearCart } = useCart()
  const params = useMemo(
    () => ({
      page: 1,
      limit: 20,
      q: debouncedSearch,
      status,
      sort,
    }),
    [debouncedSearch, status, sort],
  )

  const { data, isLoading: loading, isError: error, refetch } = useOrders(params)

  const filteredOrders = data?.orders ?? []

  const handleReorder = (order) => {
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

  if (loading) {
    return <PageSkeleton rows={4} />
  }

  if (error) {
    return (
      <ErrorState title="Unable to load orders" description="Please try again." onRetry={refetch} />
    )
  }

  return (
    <div className="shell page-section orders-page">
      {/* Header */}

      <div className="page-heading">
        <div>
          <p className="eyebrow">MY ORDERS</p>

          <h1>Order History</h1>
        </div>
      </div>

      {/* Filters */}

      <section className="orders-toolbar">
        <div className="orders-toolbar__search">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order number or business..."
            icon={<FiSearch />}
          />
        </div>

        <div className="orders-toolbar__filters">
          <select
            className="field__input"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select className="field__input" value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Orders */}

      {filteredOrders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="You haven't placed any orders yet. Browse our catalog and place your first order."
          action={
            <Button className="button--primary" to="/products">
              <FiPackage />
              Continue Shopping
            </Button>
          }
        />
      ) : (
        <div className="orders-list">
          {filteredOrders.map((order) => (
            <OrderCard key={order._id} order={order} onReorder={handleReorder} />
          ))}
        </div>
      )}
    </div>
  )
}

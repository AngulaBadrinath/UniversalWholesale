import { FiRefreshCw, FiSearch } from 'react-icons/fi'

import { Button } from '../../ui'

export function OrderToolbar({ search, setSearch, status, setStatus, onRefresh, loading }) {
  return (
    <div className="admin-toolbar">
      <div className="admin-toolbar__left">
        <div className="admin-search">
          <FiSearch />

          <input
            value={search}
            placeholder="Search orders..."
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All Status</option>

          <option value="pending">Pending</option>

          <option value="confirmed">Confirmed</option>

          <option value="preparing">Preparing</option>

          <option value="ready_for_delivery">Ready for Delivery</option>

          <option value="delivered">Delivered</option>

          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <Button className="button--soft" type="button" onClick={onRefresh} loading={loading}>
        <FiRefreshCw />
        Refresh
      </Button>
    </div>
  )
}

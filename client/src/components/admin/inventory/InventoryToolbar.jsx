import { FiRefreshCw, FiSearch } from 'react-icons/fi'

import { Button } from '../../ui'

export function InventoryToolbar({
  search,
  setSearch,
  category,
  setCategory,
  stockFilter,
  setStockFilter,
  categories = [],
  onRefresh,
  loading,
}) {
  return (
    <div className="admin-toolbar">
      <div className="admin-toolbar__left">
        <div className="admin-search">
          <FiSearch />

          <input
            placeholder="Search inventory..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All Categories</option>

          {categories.map((item) => (
            <option key={item._id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>

        <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
          <option value="all">All Stock</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>
        </select>
      </div>

      <Button className="button--soft" onClick={onRefresh} loading={loading}>
        <FiRefreshCw />
        Refresh
      </Button>
    </div>
  )
}

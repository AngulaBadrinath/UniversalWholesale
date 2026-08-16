import { FiRefreshCw, FiSearch } from 'react-icons/fi'

import { Button } from '../../ui'

export function CustomerToolbar({ search, setSearch, onRefresh, loading }) {
  return (
    <div className="admin-toolbar">
      <div className="admin-search">
        <FiSearch />

        <input
          placeholder="Search customers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Button className="button--soft" onClick={onRefresh} loading={loading}>
        <FiRefreshCw />
        Refresh
      </Button>
    </div>
  )
}

import { FiFilter, FiPlus, FiSearch } from 'react-icons/fi'

export function ProductToolbar({
  search,
  setSearch,
  category,
  setCategory,
  status,
  setStatus,
  onAdd,
  categories = [],
}) {
  return (
    <section className="admin-card">
      <div className="admin-card__body">
        <div className="product-toolbar">
          <div className="product-toolbar__search">
            <FiSearch />

            <input
              value={search}
              placeholder="Search products..."
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All Status</option>

            <option value="active">Active</option>

            <option value="inactive">Inactive</option>
          </select>

          <button className="admin-btn admin-btn--secondary" type="button">
            <FiFilter />
            Filters
          </button>

          <button className="admin-btn admin-btn--primary" type="button" onClick={onAdd}>
            <FiPlus />
            Add Product
          </button>
        </div>
      </div>
    </section>
  )
}

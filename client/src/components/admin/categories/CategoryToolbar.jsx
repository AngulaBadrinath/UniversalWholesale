import { Input } from '../../ui'

export function CategoryToolbar({ search, setSearch, onAdd }) {
  return (
    <div className="admin-toolbar">
      <Input
        placeholder="Search categories..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="admin-toolbar__search"
      />

      <button className="button button--primary" onClick={onAdd}>
        + Add Category
      </button>
    </div>
  )
}
import { EmptyState } from '../../ui'
import { CategoryRow } from './CategoryRow'

export function CategoryTable({ categories, onEdit, onDelete, onToggle }) {
  if (categories.length === 0) {
    return (
      <EmptyState
        title="No categories found"
        description="Get started by creating a new category."
      />
    )
  }

  return (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            <th style={{ width: '60px', textAlign: 'center' }}>Icon</th>
            <th>Name & Slug</th>
            <th style={{ width: '100px', textAlign: 'center' }}>Sort Order</th>
            <th>Description</th>
            <th>Status</th>
            <th style={{ width: '120px', textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>

        <tbody>
          {categories.map((category) => (
            <CategoryRow
              key={category._id}
              category={category}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggle={onToggle}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

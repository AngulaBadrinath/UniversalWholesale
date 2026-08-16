import { EmptyState } from '../../ui'

import { CategoryRow } from './CategoryRow'

export function CategoryTable({ categories, onEdit, onDelete }) {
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
            <th>Name</th>
            <th>Description</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {categories.map((category) => (
            <CategoryRow
              key={category._id}
              category={category}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

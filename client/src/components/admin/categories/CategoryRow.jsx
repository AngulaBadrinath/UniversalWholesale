import { FiEdit, FiTrash2 } from 'react-icons/fi'

import { Badge } from '../../ui'

export function CategoryRow({ category, onEdit, onDelete }) {
  return (
    <tr className="admin-table-row">
      <td>
        <div className="admin-table-cell">
          <div>
            <div className="font-medium">{category.name}</div>
            <div className="text-sm text-gray-500">{category.slug}</div>
          </div>
        </div>
      </td>

      <td>
        <div className="admin-table-cell">{category.description || '-'}</div>
      </td>

      <td>
        <div className="admin-table-cell">
          <Badge tone={category.isActive ? 'green' : 'gray'}>
            {category.isActive ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      </td>

      <td>
        <div className="admin-table-cell admin-table-actions">
          <button className="button button--ghost" onClick={() => onEdit(category)} title="Edit">
            <FiEdit />
          </button>

          <button
            className="button button--ghost button--danger"
            onClick={() => onDelete(category)}
            title="Delete"
          >
            <FiTrash2 />
          </button>
        </div>
      </td>
    </tr>
  )
}

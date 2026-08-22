import { useState } from 'react'
import { FiEdit, FiRefreshCw, FiEyeOff } from 'react-icons/fi'
import { Badge } from '../../ui'
import { getCategoryIconData, getCategoryFallbackIcon } from '../../../utils/categoryIcons'

export function CategoryRow({ category, onEdit, onDelete, onToggle }) {
  const iconData = getCategoryIconData(category)
  const fallback = getCategoryFallbackIcon(category.slug || category.name)
  const [imgError, setImgError] = useState(false)

  return (
    <tr className="admin-table-row">
      <td style={{ width: '60px', textAlign: 'center' }}>
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '6px',
            backgroundColor: 'var(--surface-2)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.25rem',
            overflow: 'hidden',
          }}
        >
          {iconData.type === 'image' && !imgError ? (
            <img
              src={iconData.src}
              alt={category.name}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              onError={() => setImgError(true)}
            />
          ) : (
            <span>{iconData.src || fallback}</span>
          )}
        </div>
      </td>

      <td>
        <div className="admin-table-cell">
          <div>
            <div className="font-medium" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>{category.name}</span>
              {category.isGlobal && (
                <span
                  style={{
                    fontSize: '0.7rem',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: 'var(--surface-3, #f1f5f9)',
                    color: 'var(--text-muted, #64748b)',
                    fontWeight: 'normal',
                  }}
                >
                  Global
                </span>
              )}
            </div>
            <div className="text-sm text-gray-500" style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
              {category.slug}
            </div>
          </div>
        </div>
      </td>

      <td style={{ width: '100px', textAlign: 'center' }}>
        <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>
          {category.sortOrder ?? category.order ?? '-'}
        </span>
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
        <div className="admin-table-cell admin-table-actions" style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
          <button className="button button--ghost" onClick={() => onEdit(category)} title="Edit Category">
            <FiEdit />
          </button>

          {category.isActive ? (
            <button
              className="button button--ghost button--danger"
              onClick={() => (onToggle ? onToggle(category) : onDelete(category))}
              title="Deactivate Category (Hide from customers)"
              style={{ color: 'var(--danger, #ef4444)' }}
            >
              <FiEyeOff />
            </button>
          ) : (
            <button
              className="button button--ghost"
              onClick={() => onToggle(category)}
              title="Reactivate Category (Show to customers)"
              style={{ color: 'var(--success, #10b981)', fontWeight: 600 }}
            >
              <FiRefreshCw />
            </button>
          )}
        </div>
      </td>
    </tr>
  )
}

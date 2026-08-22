import { useState } from 'react'
import toast from 'react-hot-toast'
import { Input, Button } from '../../ui'
import { getCategoryFallbackIcon } from '../../../utils/categoryIcons'

export function CategoryForm({ category, onSubmit, onCancel, loading }) {
  const isEdit = !!category
  const [iconUrl, setIconUrl] = useState(category?.iconUrl || category?.image || '')
  const [iconPreview, setIconPreview] = useState(category?.iconUrl || category?.image || '')
  const [sortOrder, setSortOrder] = useState(category?.sortOrder ?? category?.order ?? 0)
  const [isActive, setIsActive] = useState(category?.isActive !== false)

  function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (PNG, JPG, SVG, WebP)')
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Icon size should be under 2MB')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const dataUri = event.target?.result
      if (typeof dataUri === 'string') {
        setIconUrl(dataUri)
        setIconPreview(dataUri)
      }
    }
    reader.readAsDataURL(file)
  }

  function handleUrlChange(e) {
    const url = e.target.value
    setIconUrl(url)
    setIconPreview(url)
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const form = e.target
    const name = form.name.value.trim()
    const description = form.description.value.trim()
    const parsedOrder = parseInt(sortOrder, 10) || 0

    if (!name) {
      toast.error('Category name is required')
      return
    }

    onSubmit({
      name,
      description,
      iconUrl: iconUrl.trim(),
      image: iconUrl.trim(),
      icon: category?.icon || getCategoryFallbackIcon(name),
      tone: category?.tone || 'lime',
      order: parsedOrder,
      sortOrder: parsedOrder,
      isActive,
      isGlobal: true,
    })
  }

  const fallback = getCategoryFallbackIcon(category?.slug || category?.name)

  return (
    <form onSubmit={handleSubmit}>
      <div className="admin-form">
        <div className="field">
          <label className="field__label">Category Name *</label>
          <Input
            name="name"
            defaultValue={category?.name ?? ''}
            placeholder="Enter category name"
            autoFocus
          />
        </div>

        <div className="field">
          <label className="field__label">Description</label>
          <textarea
            name="description"
            rows={2}
            className="field__input"
            placeholder="Optional description"
            defaultValue={category?.description ?? ''}
          />
        </div>

        <div className="field">
          <label className="field__label">Category Icon / Image</label>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.5rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.75rem',
                backgroundColor: 'var(--surface-2)',
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              {iconPreview ? (
                <img
                  src={iconPreview}
                  alt="Icon Preview"
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  onError={() => setIconPreview('')}
                />
              ) : (
                <span>{fallback}</span>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ fontSize: '0.85rem' }}
              />
            </div>
          </div>
          <Input
            name="iconUrl"
            value={iconUrl.startsWith('data:') ? '(Uploaded Image Data)' : iconUrl}
            onChange={handleUrlChange}
            placeholder="Or enter image URL (https://...)"
            disabled={iconUrl.startsWith('data:')}
          />
          {iconUrl.startsWith('data:') && (
            <button
              type="button"
              onClick={() => {
                setIconUrl('')
                setIconPreview('')
              }}
              style={{
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                marginTop: '0.25rem',
              }}
            >
              ✕ Clear uploaded file
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="field">
            <label className="field__label">Sort Order (1–13)</label>
            <Input
              type="number"
              min="0"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              placeholder="e.g. 1"
            />
          </div>

          <div className="field" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <label className="field__label" style={{ marginBottom: '0.5rem' }}>Active Status</label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
              />
              <span>{isActive ? 'Active (Visible to customers)' : 'Inactive (Hidden from customers)'}</span>
            </label>
          </div>
        </div>
      </div>

      <div className="admin-modal-footer">
        <Button type="button" className="button--soft" onClick={onCancel}>
          Cancel
        </Button>

        <Button type="submit" className="button--primary" disabled={loading}>
          {loading ? 'Saving...' : isEdit ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  )
}

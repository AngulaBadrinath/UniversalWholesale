import { useEffect } from 'react'
import toast from 'react-hot-toast'

import { Input, Button } from '../../ui'

export function CategoryForm({ category, onSubmit, onCancel, loading }) {
  const isEdit = !!category

  useEffect(() => {
    if (category) {
      // Form is pre-populated via parent
    }
  }, [category])

  async function handleSubmit(e) {
    e.preventDefault()

    const form = e.target
    const name = form.name.value.trim()
    const slug = name
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
    const description = form.description.value.trim()

    if (!name) {
      toast.error('Category name is required')
      return
    }

    onSubmit({
      name,
      description,

      image: category?.image ?? '',

      icon: category?.icon ?? '📦',

      tone: category?.tone ?? 'lime',

      order: category?.order ?? 0,
    })
  }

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
            rows={3}
            className="field__input"
            placeholder="Optional description"
            defaultValue={category?.description ?? ''}
          />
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

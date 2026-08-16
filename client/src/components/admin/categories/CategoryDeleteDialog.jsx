import { ConfirmDialog } from '../../ui'

export function CategoryDeleteDialog({ open, category, onClose, onConfirm, loading }) {
  if (!category) return null

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete Category"
      message={`Are you sure you want to delete "${category.name}"? This action cannot be undone.`}
      confirmLabel="Delete"
      tone="danger"
      loading={loading}
    />
  )
}
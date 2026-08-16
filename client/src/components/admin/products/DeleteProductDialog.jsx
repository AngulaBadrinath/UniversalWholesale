import { ConfirmDialog } from '../../ui'

export function DeleteProductDialog({ open, product, onClose, onConfirm }) {
  return (
    <ConfirmDialog
      open={open}
      title="Delete Product"
      description={product ? `Delete "${product.name}"? This action cannot be undone.` : ''}
      confirmLabel="Delete"
      cancelLabel="Cancel"
      variant="danger"
      onCancel={onClose}
      onConfirm={onConfirm}
    />
  )
}

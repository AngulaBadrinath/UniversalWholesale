import { useEffect } from 'react'

import { Modal } from '../../ui'
import { ProductForm } from './ProductForm'

export function ProductModal({ open, product, onClose, onSave }) {
  // Prevent body scrolling when modal is open
  useEffect(() => {
    if (!open) return

    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <Modal open={open} onClose={onClose} title={product ? 'Edit Product' : 'Add Product'} size="lg">
      <ProductForm
        key={product?._id ?? 'new'}
        product={product}
        onCancel={onClose}
        onSubmit={onSave}
      />
    </Modal>
  )
}

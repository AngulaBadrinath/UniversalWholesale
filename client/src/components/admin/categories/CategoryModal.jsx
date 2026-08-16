import { Modal } from '../../ui'

import { CategoryForm } from './CategoryForm'

export function CategoryModal({ open, category, onClose, onSave, loading }) {
  return (
    <Modal open={open} onClose={onClose} title={category ? 'Edit Category' : 'Add Category'}>
      <CategoryForm
        category={category}
        onSubmit={onSave}
        onCancel={onClose}
        loading={loading}
      />
    </Modal>
  )
}
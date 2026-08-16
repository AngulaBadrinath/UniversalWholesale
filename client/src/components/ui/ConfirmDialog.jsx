import { FiAlertTriangle } from 'react-icons/fi'
import { Modal } from './Modal'
import { Button } from './Button'

export function ConfirmDialog({
  open,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
  onConfirm,
  onClose,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="u-flex u-flex-col u-gap-4">
        <div className="u-flex u-gap-3 u-items-start">
          <div className="rounded-full bg-red-100 p-3 dark:bg-red-900/30">
            <FiAlertTriangle size={22} className="text-red-600" aria-hidden="true" />
          </div>

          <p className="u-text-sm u-text-muted">{message}</p>
        </div>

        <div className="u-flex u-gap-3 u-justify-end">
          <Button variant="soft" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>

          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Please wait...' : confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

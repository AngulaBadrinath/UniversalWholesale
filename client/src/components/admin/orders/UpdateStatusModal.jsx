import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { Modal, Button } from '../../ui'
import { adminApi } from '../../../services/api/admin.api'

const STATUS_OPTIONS = [
  'pending',
  'confirmed',
  'preparing',
  'ready_for_delivery',
  'delivered',
  'cancelled',
]

export function UpdateStatusModal({ open, order, onClose, onUpdated }) {
  const [status, setStatus] = useState(order?.status ?? 'pending')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setStatus(order?.status ?? 'pending')
      setNote('')
    }
  }, [open, order])

  async function handleUpdate() {
    try {
      setLoading(true)

      await adminApi.orders.updateStatus(order._id, status, note.trim())

      toast.success('Order status updated & customer notified')

      onUpdated?.()

      onClose()
    } catch (err) {
      toast.error(err.message || 'Unable to update order')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Update Order Status">
      <div className="admin-form">
        <label>Status</label>

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUS_OPTIONS.map((item) => (
            <option key={item} value={item}>
              {item.replaceAll('_', ' ')}
            </option>
          ))}
        </select>

        <label>Note (optional)</label>

        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add a note about this status change (shown to the customer)"
          rows={3}
        />

        <small className="admin-form__hint">
          Saving will notify the customer by email and WhatsApp.
        </small>

        <div className="admin-modal-footer">
          <Button className="button--soft" onClick={onClose}>
            Cancel
          </Button>

          <Button className="button--primary" disabled={loading} onClick={handleUpdate}>
            {loading ? 'Updating...' : 'Update & Notify'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

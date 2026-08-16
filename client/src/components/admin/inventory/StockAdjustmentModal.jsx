import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

import { Modal, Button } from '../../ui'

export function StockAdjustmentModal({ open, product, onClose, onSave }) {
  const [adjustment, setAdjustment] = useState('')
  const [type, setType] = useState('add')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setAdjustment('')
      setType('add')
    }
  }, [open])

  if (!product) return null

  async function handleSubmit(e) {
    e.preventDefault()

    const qty = Number(adjustment)

    if (!adjustment || isNaN(qty) || qty <= 0) {
      toast.error('Please enter a valid quantity')
      return
    }

    if (type === 'remove' && qty > product.stock) {
      toast.error('Cannot remove more than current stock')
      return
    }

    setLoading(true)

    try {
      const newStock = type === 'add' ? product.stock + qty : product.stock - qty

      await onSave({
        ...product,
        stock: newStock,
      })

      onClose()
    } catch (err) {
      toast.error(err.message || 'Failed to update stock')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Adjust Stock">
      <form onSubmit={handleSubmit}>
        <div className="admin-form">
          <div className="admin-stock-info">
            <div>
              <div className="text-sm text-gray-500">Current Stock</div>
              <div className="admin-stock-current">{product.stock} units</div>
            </div>
          </div>

          <div className="field">
            <label className="field__label">Adjustment Type</label>
            <div className="admin-radio-group">
              <label className="admin-radio">
                <input
                  type="radio"
                  value="add"
                  checked={type === 'add'}
                  onChange={(e) => setType(e.target.value)}
                />
                <span>Add Stock</span>
              </label>
              <label className="admin-radio">
                <input
                  type="radio"
                  value="remove"
                  checked={type === 'remove'}
                  onChange={(e) => setType(e.target.value)}
                />
                <span>Remove Stock</span>
              </label>
            </div>
          </div>

          <div className="field">
            <label className="field__label">Quantity</label>
            <input
              type="number"
              className="field__input"
              value={adjustment}
              onChange={(e) => setAdjustment(e.target.value)}
              placeholder="Enter quantity"
              min="1"
              autoFocus
            />
          </div>
        </div>

        <div className="admin-modal-footer">
          <Button type="button" className="button--soft" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="button--primary" disabled={loading}>
            {loading ? 'Updating...' : 'Update Stock'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
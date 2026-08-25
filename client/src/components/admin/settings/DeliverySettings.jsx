import { Input } from '../../ui'
import { roundCurrency } from '../../../utils/formatCurrency'

export function DeliverySettings({ settings, updateField }) {
  return (
    <div className="admin-settings-section">
      <h3>Delivery Settings</h3>

      <div className="admin-form-grid">
        <Input
          label="Delivery Fee ($)"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          value={settings.deliveryFee ?? ''}
          onChange={(e) => updateField('deliveryFee', roundCurrency(e.target.value))}
        />

        <Input
          label="Free Delivery Threshold ($)"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          value={settings.freeDeliveryThreshold ?? ''}
          onChange={(e) => updateField('freeDeliveryThreshold', roundCurrency(e.target.value))}
          helperText="Orders above this amount get free delivery"
        />
      </div>
    </div>
  )
}
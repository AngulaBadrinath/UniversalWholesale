import { Input } from '../../ui'

export function DeliverySettings({ settings, updateField }) {
  return (
    <div className="admin-settings-section">
      <h3>Delivery Settings</h3>

      <div className="admin-form-grid">
        <Input
          label="Delivery Fee ($)"
          type="number"
          value={settings.deliveryFee}
          onChange={(e) => updateField('deliveryFee', Number(e.target.value))}
        />

        <Input
          label="Free Delivery Threshold ($)"
          type="number"
          value={settings.freeDeliveryThreshold}
          onChange={(e) => updateField('freeDeliveryThreshold', Number(e.target.value))}
          helperText="Orders above this amount get free delivery"
        />
      </div>
    </div>
  )
}
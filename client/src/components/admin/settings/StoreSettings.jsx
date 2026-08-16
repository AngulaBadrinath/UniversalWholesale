import { Input } from '../../ui'

export function StoreSettings({ settings, updateField }) {
  return (
    <div className="admin-settings-section">
      <h3>Store Information</h3>

      <div className="admin-form-grid">
        <Input
          label="Store Name"
          value={settings.storeName}
          onChange={(e) => updateField('storeName', e.target.value)}
        />

        <Input
          label="Email"
          type="email"
          value={settings.storeEmail}
          onChange={(e) => updateField('storeEmail', e.target.value)}
        />

        <Input
          label="Phone"
          value={settings.storePhone}
          onChange={(e) => updateField('storePhone', e.target.value)}
        />

        <Input
          label="Address"
          value={settings.storeAddress}
          onChange={(e) => updateField('storeAddress', e.target.value)}
        />
      </div>
    </div>
  )
}
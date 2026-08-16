import { Input } from '../../ui'

export function TaxSettings({ settings, updateField }) {
  return (
    <div className="admin-settings-section">
      <h3>Tax Settings</h3>

      <div className="admin-form-grid">
        <Input
          label="Tax Name"
          value={settings.taxName}
          onChange={(e) => updateField('taxName', e.target.value)}
          helperText="e.g., GST, VAT, Sales Tax"
        />

        <Input
          label="Tax Rate (%)"
          type="number"
          value={settings.taxRate}
          onChange={(e) => updateField('taxRate', Number(e.target.value))}
          helperText="Percentage applied to orders"
        />
      </div>
    </div>
  )
}
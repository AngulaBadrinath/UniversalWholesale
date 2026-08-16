import { useState } from 'react'
import { Input } from '../components/ui'

const STORAGE_KEY = 'mini-grocery-admin-settings'
const DEFAULTS = {
  storeName: 'Universal Wholesale',
  ownerName: 'Admin User',
  phone: '+91-9876543210',
  email: 'admin@universalwholesale.com',
  address: '',
  deliveryCharge: 29,
  freeDeliveryThreshold: 499,
  taxRate: 5,
  currency: 'USD',
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) }
  } catch {
    // parsing error — fall through to defaults
  }
  return { ...DEFAULTS }
}

function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
}

export function AdminSettingsPage() {
  const [settings, setSettings] = useState(loadSettings)
  const [savedMsg, setSavedMsg] = useState('')

  const handleSave = () => {
    saveSettings(settings)
    setSavedMsg('Settings saved successfully.')
    setTimeout(() => setSavedMsg(''), 3000)
  }

  const handleChange = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="shell page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ADMIN</p>
          <h1>Settings</h1>
        </div>
      </div>

      {savedMsg && <div className="alert alert--success" role="alert">{savedMsg}</div>}

      <section className="admin-section">
        <h2>Store information</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="admin-filters__group">
            <label>Store name</label>
            <Input value={settings.storeName} onChange={(e) => handleChange('storeName', e.target.value)} />
          </div>
          <div className="admin-filters__group">
            <label>Owner name</label>
            <Input value={settings.ownerName} onChange={(e) => handleChange('ownerName', e.target.value)} />
          </div>
          <div className="admin-filters__group">
            <label>Phone</label>
            <Input value={settings.phone} onChange={(e) => handleChange('phone', e.target.value)} />
          </div>
          <div className="admin-filters__group">
            <label>Email</label>
            <Input value={settings.email} onChange={(e) => handleChange('email', e.target.value)} />
          </div>
          <div className="admin-filters__group" style={{ gridColumn: '1 / -1' }}>
            <label>Address</label>
            <Input value={settings.address} onChange={(e) => handleChange('address', e.target.value)} placeholder="Full business address" />
          </div>
        </div>
      </section>

      <section className="admin-section">
        <h2>Delivery & pricing</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="admin-filters__group">
            <label>Delivery charge ($)</label>
            <input
              type="number"
              className="field__input"
              value={settings.deliveryCharge}
              onChange={(e) => handleChange('deliveryCharge', Number(e.target.value))}
              min="0"
            />
          </div>
          <div className="admin-filters__group">
            <label>Free delivery threshold ($)</label>
            <input
              type="number"
              className="field__input"
              value={settings.freeDeliveryThreshold}
              onChange={(e) => handleChange('freeDeliveryThreshold', Number(e.target.value))}
              min="0"
            />
          </div>
          <div className="admin-filters__group">
            <label>Tax rate (%)</label>
            <input
              type="number"
              className="field__input"
              value={settings.taxRate}
              onChange={(e) => handleChange('taxRate', Number(e.target.value))}
              min="0"
            />
          </div>
          <div className="admin-filters__group">
            <label>Currency</label>
            <input
              type="text"
              className="field__input"
              value={settings.currency}
              onChange={(e) => handleChange('currency', e.target.value)}
            />
          </div>
        </div>
      </section>

      <div style={{ marginTop: '2rem' }}>
        <button className="button button--primary" onClick={handleSave}>Save settings</button>
      </div>
    </div>
  )
}

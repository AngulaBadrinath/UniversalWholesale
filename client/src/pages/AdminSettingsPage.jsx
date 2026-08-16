import { Button } from '../components/ui'

import {
  StoreSettings,
  DeliverySettings,
  TaxSettings,
  NotificationSettings,
} from '../components/admin/settings'

import { useAdminSettings } from '../hooks/admin/useAdminSettings'

export function AdminSettingsPage() {
  const {
    settings,
    loading,
    saved,
    updateField,
    saveSettings,
    resetSettings,
  } = useAdminSettings()

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage store configuration</p>
        </div>

        <div className="admin-actions">
          {saved && (
            <span className="admin-saved-badge">Saved!</span>
          )}

          <Button className="button--soft" onClick={resetSettings}>
            Reset
          </Button>

          <Button className="button--primary" onClick={saveSettings} disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <StoreSettings settings={settings} updateField={updateField} />

      <div className="admin-mt">
        <DeliverySettings settings={settings} updateField={updateField} />
      </div>

      <div className="admin-mt">
        <TaxSettings settings={settings} updateField={updateField} />
      </div>

      <div className="admin-mt">
        <NotificationSettings settings={settings} updateField={updateField} />
      </div>
    </div>
  )
}

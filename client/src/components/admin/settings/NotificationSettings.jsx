import { Switch } from '../../ui'

export function NotificationSettings({ settings, updateField }) {
  return (
    <div className="admin-settings-section">
      <h3>Notification Settings</h3>

      <div className="admin-settings-list">
        <div className="admin-settings-item">
          <div>
            <div className="font-medium">Email Notifications</div>
            <div className="text-sm text-gray-500">Send order updates via email</div>
          </div>
          <Switch
            checked={settings.enableEmailNotifications}
            onChange={(e) => updateField('enableEmailNotifications', e.target.checked)}
          />
        </div>

        <div className="admin-settings-item">
          <div>
            <div className="font-medium">SMS Notifications</div>
            <div className="text-sm text-gray-500">Send order updates via SMS</div>
          </div>
          <Switch
            checked={settings.enableSmsNotifications}
            onChange={(e) => updateField('enableSmsNotifications', e.target.checked)}
          />
        </div>

        <div className="admin-settings-item">
          <div>
            <div className="font-medium">Order Notifications</div>
            <div className="text-sm text-gray-500">Notify when new orders are placed</div>
          </div>
          <Switch
            checked={settings.enableOrderNotifications}
            onChange={(e) => updateField('enableOrderNotifications', e.target.checked)}
          />
        </div>

        <div className="admin-settings-item">
          <div>
            <div className="font-medium">Stock Alerts</div>
            <div className="text-sm text-gray-500">Alert when products are low in stock</div>
          </div>
          <Switch
            checked={settings.enableStockAlerts}
            onChange={(e) => updateField('enableStockAlerts', e.target.checked)}
          />
        </div>
      </div>
    </div>
  )
}
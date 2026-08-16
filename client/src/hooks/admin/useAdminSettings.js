import { useEffect, useState } from 'react'

import { settingsApi } from '../../services/api/settings.api'
import { useSettingsStore, DEFAULT_SETTINGS } from '../../stores/useSettingsStore'

export function useAdminSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    settingsApi
      .get()
      .then(({ data }) => setSettings({ ...DEFAULT_SETTINGS, ...(data.data.settings || {}) }))
      .catch(() => {
        // Fall back to defaults if the backend is unreachable.
      })
  }, [])

  function updateField(field, value) {
    setSettings((prev) => ({ ...prev, [field]: value }))
    setSaved(false)
  }

  async function saveSettings() {
    setLoading(true)
    try {
      const { data } = await settingsApi.update(settings)
      const updated = { ...DEFAULT_SETTINGS, ...(data.data.settings || {}) }

      setSettings(updated)
      setSaved(true)

      // Propagate the saved settings to the customer-facing store immediately.
      useSettingsStore.getState().apply(updated)

      setTimeout(() => setSaved(false), 3000)

      return updated
    } finally {
      setLoading(false)
    }
  }

  function resetSettings() {
    settingsApi
      .get()
      .then(({ data }) => setSettings({ ...DEFAULT_SETTINGS, ...(data.data.settings || {}) }))
      .catch(() => {})

    setSaved(false)
  }

  return {
    settings,
    loading,
    saved,
    updateField,
    saveSettings,
    resetSettings,
  }
}
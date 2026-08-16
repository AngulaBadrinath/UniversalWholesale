import { getAppSettings, updateAppSettings, DEFAULT_SETTINGS } from '../services/setting.service.js'
import { asyncHandler } from '../utils/asyncHandler.js'

// Only these settings are writable by admins; anything else is ignored.
const WRITABLE_KEYS = Object.keys(DEFAULT_SETTINGS)

export const getSettings = asyncHandler(async (req, res) => {
  const settings = await getAppSettings()
  res.json({ success: true, data: { settings } })
})

export const updateSettings = asyncHandler(async (req, res) => {
  const data = {}
  for (const key of WRITABLE_KEYS) {
    if (req.body[key] !== undefined) data[key] = req.body[key]
  }

  const settings = await updateAppSettings(data)
  res.json({ success: true, data: { settings } })
})
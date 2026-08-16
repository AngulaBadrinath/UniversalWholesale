import { Router } from 'express'
import { getSettings } from '../controllers/setting.controller.js'

const router = Router()

// Public settings (read-only). Admin updates go through /api/admin/settings.
router.get('/', getSettings)

export const settingsRoutes = router
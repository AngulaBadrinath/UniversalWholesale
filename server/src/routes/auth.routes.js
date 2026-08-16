import { Router } from 'express'
import { register, login, refresh, forgotPassword, resetPassword, verifyEmail, changePassword, getMe, logout } from '../controllers/auth.controller.js'
import { validate } from '../middleware/validate.js'
import { registerSchema, loginSchema, refreshSchema, forgotPasswordSchema, resetPasswordSchema, verifyEmailSchema, changePasswordSchema } from '../validators/auth.validator.js'
import { protect } from '../middleware/auth.js'
import { authLimiter } from '../middleware/rateLimiter.js'

const router = Router()

router.post('/register', authLimiter, validate(registerSchema), register)
router.post('/login', authLimiter, validate(loginSchema), login)
router.post('/refresh', validate(refreshSchema), refresh)
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), forgotPassword)
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), resetPassword)
router.post('/verify-email', validate(verifyEmailSchema), verifyEmail)
router.post('/change-password', protect, validate(changePasswordSchema), changePassword)
router.get('/me', protect, getMe)
router.post('/logout', protect, logout)

export const authRoutes = router
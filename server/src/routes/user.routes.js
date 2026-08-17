import { Router } from 'express'
import { updateProfile } from '../controllers/user.controller.js'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { z } from 'zod'

const router = Router()

router.use(protect)

const profileSchema = z.object({
  name: z.string().min(2).max(60).optional(),
  phone: z
    .string()
    .trim()
    .refine((val) => {
      if (!val) return true
      const d = val.replace(/\D/g, '')
      return d.length === 10 || (d.length === 11 && d.startsWith('1'))
    }, 'Please enter a valid 10-digit US phone number')
    .optional(),
  avatar: z.string().url().optional(),
  firstName: z.string().trim().max(60).optional(),
  lastName: z.string().trim().max(60).optional(),
  companyName: z.string().trim().max(100).optional(),
  businessName: z.string().trim().max(100).optional(),
  gst: z.string().trim().max(30).optional(),
})

router.put('/profile', validate(profileSchema), updateProfile)

export const userRoutes = router
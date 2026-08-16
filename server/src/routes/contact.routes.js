import { Router } from 'express'
import { submitContactForm } from '../controllers/contact.controller.js'
import { validate } from '../middleware/validate.js'
import { contactLimiter } from '../middleware/rateLimiter.js'
import { z } from 'zod'

const router = Router()

const contactSchema = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email(),
  subject: z.string().min(3).max(150),
  message: z.string().min(10).max(2000),
})

router.post('/', contactLimiter, validate(contactSchema), submitContactForm)

export const contactRoutes = router
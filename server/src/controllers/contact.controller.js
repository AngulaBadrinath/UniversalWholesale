import { ContactMessage } from '../models/ContactMessage.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { NotificationService } from '../services/notification.service.js'
import { config } from '../config/env.js'

export const submitContactForm = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body

  const contactMessage = await ContactMessage.create({ name, email, subject, message })

  await NotificationService.send({
    type: 'contact_form',
    recipientEmail: config.notification?.adminEmail || email,
    channels: { email: {} },
    subject: `New Contact Form: ${subject}`,
    content: `From: ${name} (${email})\n\n${message}`,
    payload: { name },
  })

  res.status(201).json({ success: true, message: 'Message sent successfully', data: { contactMessage } })
})
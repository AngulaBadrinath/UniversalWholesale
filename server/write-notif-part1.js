import fs from 'fs'
const part1 = `import { sendEmail } from './email.service.js'
import { sendWhatsApp } from './whatsapp.service.js'
import { Notification, NOTIFICATION_CHANNELS } from '../models/Notification.js'
import { config } from '../config/env.js'

// Error patterns that are permanent (authentication, permission, invalid data).
// These should NOT trigger retries because retrying will always fail.
const PERMANENT_ERROR_PATTERNS = [
  /401[:\\s]/i,
  /403[:\\s]/i,
  /422[:\\s]/i,
  /Authentication Error/i,
  /The gmail\\.com domain is not verified/i,
  /restricted_api_key/i,
  /Invalid API key/i,
  /Invalid OAuth/i,
  /Bad request/i,
]

function isPermanentError(error) {
  if (!error || !error.message) return false
  return PERMANENT_ERROR_PATTERNS.some((p) => p.test(error.message))
}

async function deliver(notification, channel, payload) {
  if (config.notificationDeliveryMode !== 'production') {
    console.info(\`[NOTIFICATION] Development delivery skipped for \${channel}\`, {
      notificationId: notification._id,
      type: notification.type,
    })
    notification.attempts.push({ channel, status: 'sent', attemptedAt: new Date() })
    await notification.save()
    return { success: true, skipped: true }
  }

  let result
  let error = null

  try {
    if (channel === NOTIFICATION_CHANNELS.EMAIL) {
      console.log('[DELIVER] Calling sendEmail...')
      result = await sendEmail(payload)
      console.log('[DELIVER] sendEmail completed, result:', result)
    } else if (channel === NOTIFICATION_CHANNELS.WHATSAPP) {
      console.log('[DELIVER] Calling sendWhatsApp...')
      result = await sendWhatsApp({
        to: payload.to,
        templateName: payload.templateName,
        body: payload.body,
      })
      console.log('[DELIVER] sendWhatsApp completed, result:', result)
    }
  } catch (err) {
    console.log('[DELIVER] Error in', channel, ':', err.message)
    error = err
  }

  const attempt = {
    channel,
    status: error ? 'failed' : 'sent',
    error: error ? error.message : undefined,
    attemptedAt: new Date(),
  }

  notification.attempts.push(attempt)

  const channelField = notification.channels[channel]
  if (channelField) {
    if (result?.messageId) channelField.messageId = result.messageId
  }

  console.log('[DELIVER] Saving notification after', channel, 'attempt')
  await notification.save()

  // Retry only for transient (non-permanent) errors, up to maxAttempts
  const channelAttempts = notification.attempts.filter((a) => a.channel === channel)
  console.log('[DELIVER] Channel attempts for', channel, ':', channelAttempts.length, 'max:', notification.maxAttempts)
  if (error && !isPermanentError(error) && channelAttempts.length < notification.maxAttempts) {
    const delay = Math.pow(2, channelAttempts.length) * 1000
    console.log('[DELIVER] Retrying', channel, 'after', delay, 'ms')
    await new Promise((r) => setTimeout(r, delay))
    await deliver(notification, channel, payload)
  }

  console.log('[DELIVER] Returning for', channel, 'success:', !error)
  return { success: !error, error }
}
`
fs.writeFileSync('src/services/notification.service.js', part1, 'utf8')
console.log('Part 1 written')

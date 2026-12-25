import { sendEmail } from './email.service.js'
import { sendWhatsApp } from './whatsapp.service.js'
import { sendUltraMsg } from './ultramsg.service.js'
import { Notification, NOTIFICATION_CHANNELS, NOTIFICATION_STATUS } from '../models/Notification.js'
import { config } from '../config/env.js'

const PERMANENT_ERROR_PATTERNS = [
  /401[:\s]/i, /403[:\s]/i, /422[:\s]/i,
  /Authentication Error/i, /The gmail\.com domain is not verified/i,
  /restricted_api_key/i, /Invalid API key/i, /Invalid OAuth/i, /Bad request/i,
]

function isPermanentError(error) {
  if (!error || !error.message) return false
  return PERMANENT_ERROR_PATTERNS.some((p) => p.test(error.message))
}

async function deliver(notification, channel, payload) {
  let result
  let error = null

  if (config.notificationDeliveryMode === 'production') {
    try {
      if (channel === NOTIFICATION_CHANNELS.EMAIL) {
        result = await sendEmail(payload)
      } else if (channel === NOTIFICATION_CHANNELS.WHATSAPP) {
        const provider = config.whatsapp.provider || 'cloud'
        if (provider === 'ultramsg') {
          result = await sendUltraMsg({
            to: payload.to,
            body: payload.body || '',
          })
        } else {
          result = await sendWhatsApp({
            to: payload.to,
            templateName: payload.templateName,
            body: payload.body,
          })
        }
      }
    } catch (err) {
      error = err
    }
  } else {
    console.info(`[NOTIFICATION] Development delivery skipped for ${channel}`)
  }

  const attempt = {
    channel,
    status: error ? NOTIFICATION_STATUS.FAILED : NOTIFICATION_STATUS.SENT,
    error: error ? error.message : undefined,
    attemptedAt: new Date(),
  }

  // Track in-memory for the caller and for retry book-keeping.
  notification.attempts.push(attempt)

  const update = { $push: { attempts: attempt } }
  const channelField = notification.channels[channel]
  if (channelField && result?.messageId) {
    update.$set = { [`channels.${channel}.messageId`]: result.messageId }
  }

  // Persist each channel atomically instead of saving the whole in-memory
  // document. Saving the same document once per channel triggered a Mongoose
  // "VersionError: No matching document found ... modifiedPaths attempts" which
  // caused the second channel (e.g. WhatsApp) to fail silently.
  await Notification.updateOne({ _id: notification._id }, update)

  const channelAttempts = notification.attempts.filter((a) => a.channel === channel)
  if (error && !isPermanentError(error) && channelAttempts.length < notification.maxAttempts) {
    const delay = Math.pow(2, channelAttempts.length) * 1000
    await new Promise((r) => setTimeout(r, delay))
    await deliver(notification, channel, payload)
  }

  return { success: !error, error }
}

async function processDelivery(notification, channels, channelPayloads) {
  try {
    const results = {}
    for (const channel of channels) {
      try {
        results[channel] = await deliver(notification, channel, channelPayloads[channel])
      } catch (err) {
        console.error('[NOTIFICATION] Unexpected error in deliver for', channel, ':', err)
        results[channel] = { success: false, error: err.message }
      }
    }

    const deliveredChannels = Object.values(results).filter((r) => r?.success).length
    notification.status =
      deliveredChannels === channels.length
        ? 'delivered'
        : deliveredChannels > 0
          ? 'partially_delivered'
          : 'failed'

    await Notification.updateOne({ _id: notification._id }, { $set: { status: notification.status } })
  } catch (err) {
    console.error('[NOTIFICATION] Background delivery failed:', err)
    notification.status = 'failed'
    await Notification.updateOne({ _id: notification._id }, { $set: { status: 'failed' } }).catch((e) =>
      console.error('[NOTIFICATION] Failed to update notification status:', e),
    )
  }
}

export const NotificationService = {
  async send({ type, recipient, recipientEmail, recipientPhone, channels, subject, content, relatedOrder, metadata, payload = {} }) {
    const notification = await Notification.create({
      type,
      recipient,
      recipientEmail,
      recipientPhone,
      subject,
      content,
      relatedOrder,
      metadata,
      channels: Object.keys(channels).reduce((acc, key) => {
        if (key === 'email') {
          const emailConfig = channels[key] || {}
          acc[key] = {
            to: emailConfig.to || recipientEmail,
            subject: emailConfig.subject || subject,
          }
        } else {
          const channelConfig = channels[key] || {}
          acc[key] = {
            to: channelConfig.to || recipientPhone,
          }
        }
        return acc
      }, {      }),
    })

    const channelPayloads = {}
    for (const channel of Object.keys(channels)) {
      const channelConfig = channels[channel] || {}
      const deliveryData = { ...payload, ...channelConfig }
      if (channel === 'email') {
        channelPayloads.email = {
          to: channelConfig.to || recipientEmail,
          type: deliveryData.emailType || type,
          name: deliveryData.name,
          orderNumber: deliveryData.orderNumber,
          amount: deliveryData.amount,
          status: deliveryData.status,
          subject: deliveryData.subject || subject,
          content: deliveryData.content || content,
          items: deliveryData.items,
          resetUrl: deliveryData.resetUrl,
          expiryMinutes: deliveryData.expiryMinutes,
        }
      } else {
        channelPayloads.whatsapp = {
          to: channelConfig.to || recipientPhone,
          templateName: deliveryData.templateName || 'order_updates',
          body: deliveryData.body || content,
        }
      }
    }

    processDelivery(notification, Object.keys(channels), channelPayloads).catch((err) => {
      console.error('[NOTIFICATION] Background delivery error:', err)
    })

    return notification
  },

  async getLogs({ page = 1, limit = 20, type, status }) {
    const query = {}
    if (type) query.type = type
    if (status) query.status = status

    const [notifications, total] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('recipient', 'name email phone'),
      Notification.countDocuments(query),
    ])

    return {
      notifications,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    }
  },
}

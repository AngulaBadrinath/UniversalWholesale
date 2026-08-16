import fs from 'fs'
const part3 = `
export const NotificationService = {
  async send({ type, recipient, recipientEmail, recipientPhone, channels, subject, content, relatedOrder, metadata, payload = {} }) {
    console.log('[NOTIFICATION] Starting send, type:', type, 'channels:', Object.keys(channels))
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
      }, {}),
    })
    console.log('[NOTIFICATION] Created notification:', notification._id)

    // Build delivery payloads for each channel (pure data — no I/O)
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
        }
      } else {
        channelPayloads.whatsapp = {
          to: channelConfig.to || recipientPhone,
          templateName: deliveryData.templateName || 'order_updates',
          body: deliveryData.body || content,
        }
      }
    }

    // Start delivery in the BACKGROUND so the order response is not blocked.
    // The notification is already stored in MongoDB — delivery is secondary.
    processDelivery(notification, Object.keys(channels), channelPayloads).catch((err) => {
      console.error('[NOTIFICATION] Background delivery error:', err)
    })

    // Return immediately — notification persisted, delivery happening async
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
`
fs.appendFileSync('src/services/notification.service.js', part3, 'utf8')
console.log('Part 3 written')

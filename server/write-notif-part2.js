import fs from 'fs'
const part2 = `
/**
 * Processes all channel deliveries for a notification.
 * Runs in the background so it does not block the HTTP request.
 */
async function processDelivery(notification, channels, channelPayloads) {
  try {
    const results = {}
    for (const channel of Object.keys(channels)) {
      console.log('[NOTIFICATION] Delivering via channel:', channel)
      console.log('[NOTIFICATION] Calling deliver for', channel, 'time:', Date.now())
      try {
        results[channel] = await deliver(notification, channel, channelPayloads[channel])
      } catch (err) {
        console.error('[NOTIFICATION] Unexpected error in deliver for', channel, ':', err)
        results[channel] = { success: false, error: err.message }
      }
      console.log('[NOTIFICATION] Deliver completed for', channel, 'success:', results[channel]?.success, 'time:', Date.now())
    }

    const deliveredChannels = Object.values(results).filter((r) => r?.success).length
    notification.status =
      deliveredChannels === Object.keys(channels).length
        ? 'delivered'
        : deliveredChannels > 0
          ? 'partially_delivered'
          : 'failed'
    await notification.save()
    console.log('[NOTIFICATION] Final status:', notification.status)
  } catch (err) {
    console.error('[NOTIFICATION] Background delivery failed:', err)
    notification.status = 'failed'
    await notification.save().catch((e) => console.error('[NOTIFICATION] Failed to save notification status:', e))
  }
}
`
fs.appendFileSync('src/services/notification.service.js', part2, 'utf8')
console.log('Part 2 written')

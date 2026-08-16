import { config } from '../config/env.js'

/**
 * Normalise phone numbers for UltraMsg / WhatsApp.
 * Accepts formats like:
 *   - 9392194760
 *   - +919392194760
 *   - 919392194760
 * Always returns digits only: 919392194760
 */
function normalizePhone(phone) {
  if (!phone) return ''
  return String(phone).replace(/[^\d]/g, '')
}

export async function sendUltraMsg({ to, body = '' }) {
  const instanceId = config.whatsapp.ultramsg?.instanceId
  const token = config.whatsapp.ultramsg?.token
  const baseUrl = config.whatsapp.ultramsg?.baseUrl

        // Mirror email.service.js / whatsapp.service.js: skip delivery gracefully
  // when credentials are missing instead of throwing. A thrown error is caught
  // by notification.service.deliver(), and because it is not a permanent
  // 401/403/422 pattern it is retried with exponential backoff (~14s) which
  // wastes time and marks the WhatsApp channel failed even though the only
  // problem is unconfigured credentials.
  if (!instanceId || !token || !baseUrl) {
    console.warn('[ULTRAMSG] UltraMsg credentials not configured — skipping WhatsApp message')
    return { skipped: true }
  }

  const normalizedTo = normalizePhone(to)
  if (!normalizedTo) {
    throw new Error('UltraMsg recipient phone number is required')
  }

  const url = `${baseUrl.replace(/\/$/, '')}/messages/chat`

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 10000)

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        token,
        to: normalizedTo,
        body,
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`UltraMsg API error: ${response.status} — ${errorText}`)
    }

    const data = await response.json()
    return {
      messageId: data?.id || data?.messageId || data?.sent || undefined,
      raw: data,
    }
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('UltraMsg API request timeout')
    }
    throw err
  } finally {
    clearTimeout(timeoutId)
  }
}

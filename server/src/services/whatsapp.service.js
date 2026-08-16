import { config } from '../config/env.js'

/**
 * Normalises a phone number for the WhatsApp Cloud API.
 * The API expects an international phone number **without** the leading '+'
 * (e.g. "919234567890").  We strip every non-digit so callers can pass
 * "+91 92345-67890" or "9234567890" and we get the digits only.
 */
function normalizePhone(phone) {
  if (!phone) return ''
  // Remove all characters that are not digits
  const digits = String(phone).replace(/[^\d]/g, '')
  return digits
}

export async function sendWhatsApp({ to, templateName = 'order_updates', body = '' }) {
  const normalizedTo = normalizePhone(to)
  if (!config.whatsapp.accessToken || !config.whatsapp.phoneNumberId) {
    console.warn('[WHATSAPP] WhatsApp credentials not configured — skipping WhatsApp message')
    return { skipped: true }
  }

  const url = `https://graph.facebook.com/v19.0/${config.whatsapp.phoneNumberId}/messages`

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 10000)

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.whatsapp.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: normalizedTo,
        type: templateName ? 'template' : 'text',
        ...(templateName
          ? {
              template: {
                name: templateName,
                language: { code: 'en' },
                components: body ? [{ type: 'body', parameters: [{ type: 'text', text: body }] }] : [],
              },
            }
          : { text: { body } }),
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`WhatsApp API error: ${response.status} — ${errorText}`)
    }

    const data = await response.json()
    return { messageId: data?.messages?.[0]?.id }
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('WhatsApp API request timeout')
    }
    throw err
  } finally {
    clearTimeout(timeoutId)
  }
}
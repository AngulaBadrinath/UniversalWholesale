/**
 * Universal Wholesale — US Phone Utilities (E.164 & Formatting)
 * Country: United States (+1)
 */

/**
 * Extracts the 10 national digits of a US phone number.
 * Safely handles E.164 (+1XXXXXXXXXX), formatted strings, raw 10/11 digits, and partial inputs.
 * @param {string|number} value
 * @returns {string} exactly 0-10 numeric digits
 */
export function cleanUsPhoneDigits(value) {
  if (!value && value !== 0) return ''
  let str = String(value).trim()
  if (!str) return ''

  // Strip international +1 or + prefix first
  if (str.startsWith('+1')) {
    str = str.slice(2)
  } else if (str.startsWith('+')) {
    str = str.slice(1)
  }

  let digits = str.replace(/\D/g, '')

  // If 11 digits starting with 1, strip the country code
  if (digits.length === 11 && digits.startsWith('1')) {
    digits = digits.slice(1)
  } else if (digits.length > 11 && digits.startsWith('1')) {
    digits = digits.slice(1)
  }

  return digits.slice(0, 10)
}

/**
 * Formats a raw or partial phone input as (XXX) XXX-XXXX for display as the user types.
 * @param {string|number} value
 * @returns {string} e.g. "(555) 123-4567"
 */
export function formatUsPhoneInput(value) {
  const digits = cleanUsPhoneDigits(value)
  if (!digits) return ''

  if (digits.length <= 3) {
    return `(${digits}`
  }
  if (digits.length <= 6) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
  }
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`
}

/**
 * Converts a US phone number to canonical E.164 format (+1XXXXXXXXXX).
 * @param {string|number} value
 * @returns {string} e.g. "+15551234567" or empty string
 */
export function toE164(value) {
  const digits = cleanUsPhoneDigits(value)
  if (!digits) return ''
  return `+1${digits}`
}

/**
 * Converts a US phone number to normalized international format for WhatsApp / UltraMsg / wa.me (1XXXXXXXXXX).
 * @param {string|number} value
 * @returns {string} e.g. "15551234567" or empty string
 */
export function toWhatsAppNumber(value) {
  const digits = cleanUsPhoneDigits(value)
  if (!digits) return ''
  return `1${digits}`
}

/**
 * Formats any stored phone number (E.164 or legacy raw digits) into a clean presentation string:
 * +1 (555) 123-4567
 * @param {string|number} value
 * @returns {string}
 */
export function formatDisplayPhone(value) {
  if (!value && value !== 0) return '—'
  const digits = cleanUsPhoneDigits(value)
  if (digits.length === 10) {
    return `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`
  }
  const str = String(value).trim()
  return str || '—'
}

/**
 * Validates whether the given value contains exactly 10 valid US national digits.
 * @param {string|number} value
 * @returns {boolean}
 */
export function isValidUsPhone(value) {
  const digits = cleanUsPhoneDigits(value)
  return digits.length === 10
}


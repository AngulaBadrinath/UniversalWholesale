/**
 * Universal Wholesale — US Phone Utilities (E.164 & Formatting)
 * Country: United States (+1)
 */

/**
 * Extracts the 10 national digits of a US phone number.
 * If 11 digits starting with '1' are passed, strips the country code.
 * @param {string} value
 * @returns {string} exactly up to 10 numeric digits
 */
export function cleanUsPhoneDigits(value) {
  if (!value) return ''
  const digits = String(value).replace(/\D/g, '')
  if (digits.length === 11 && digits.startsWith('1')) {
    return digits.slice(1, 11)
  }
  return digits.slice(0, 10)
}

/**
 * Formats a raw or partial phone input as (XXX) XXX-XXXX for display as the user types.
 * @param {string} value
 * @returns {string} e.g. "(234) 567-8901"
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
 * Converts a US phone number to standard E.164 format (+1XXXXXXXXXX).
 * @param {string} value
 * @returns {string} e.g. "+12345678901" or empty string
 */
export function toE164(value) {
  const digits = cleanUsPhoneDigits(value)
  if (!digits) return ''
  return `+1${digits}`
}

/**
 * Formats any stored phone number (E.164 or raw digits) into a clean presentation string:
 * 🇺🇸 +1 (234) 567-8901
 * @param {string} value
 * @returns {string}
 */
export function formatDisplayPhone(value) {
  if (!value) return '—'
  const digits = cleanUsPhoneDigits(value)
  if (digits.length === 10) {
    return `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`
  }
  return String(value)
}

/**
 * Validates whether the given value contains exactly 10 valid US digits.
 * @param {string} value
 * @returns {boolean}
 */
export function isValidUsPhone(value) {
  const digits = cleanUsPhoneDigits(value)
  return digits.length === 10
}

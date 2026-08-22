/**
 * Universal Wholesale — Server US ZIP Code Utilities & Validation
 * Standard 5-digit US Postal Code (e.g. 90210, 10001) or 5+4 format (e.g. 12345-6789)
 */

/**
 * Normalizes a ZIP input string by trimming whitespace.
 * Does NOT silently truncate invalid characters or excess digits.
 * @param {string|number} value
 * @returns {string}
 */
export function cleanUsZip(value) {
  if (!value && value !== 0) return ''
  return String(value).trim()
}

/**
 * Validates whether the given value is a valid US ZIP code (5 digits or 5+4 format).
 * Accepts "12345" or "12345-6789".
 * Rejects 6-digit codes (e.g. "123456"), letters, and invalid separators.
 * @param {string|number} value
 * @returns {boolean}
 */
export function isValidUsZip(value) {
  if (!value && value !== 0) return false
  const trimmed = String(value).trim()
  return /^\d{5}(-\d{4})?$/.test(trimmed)
}

/**
 * Normalizes a ZIP code by trimming whitespace.
 * @param {string|number} value
 * @returns {string}
 */
export function normalizeUsZip(value) {
  return cleanUsZip(value)
}

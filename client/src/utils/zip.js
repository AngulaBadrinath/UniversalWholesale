/**
 * Universal Wholesale — US ZIP Code Utilities & Validation
 * Standard 5-digit US Postal Code (e.g. 90210, 10001) or 5+4 format (e.g. 12345-6789)
 */

/**
 * Cleans a ZIP input string by trimming and removing disallowed characters.
 * @param {string} value
 * @returns {string}
 */
export function cleanUsZip(value) {
  if (!value) return ''
  const trimmed = String(value).trim()
  // Keep only digits and optional hyphen
  return trimmed.replace(/[^\d-]/g, '').slice(0, 10)
}

/**
 * Validates whether the given value is a valid US ZIP code (5 digits or 5+4 format).
 * @param {string} value
 * @returns {boolean}
 */
export function isValidUsZip(value) {
  if (!value) return false
  const trimmed = String(value).trim()
  return /^\d{5}(-\d{4})?$/.test(trimmed)
}

/**
 * Normalizes a ZIP code to a standard 5-digit string when possible.
 * @param {string} value
 * @returns {string}
 */
export function normalizeUsZip(value) {
  const cleaned = cleanUsZip(value)
  return cleaned
}

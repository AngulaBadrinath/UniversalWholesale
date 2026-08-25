import { useSettingsStore } from '../stores/useSettingsStore'

/**
 * Universal Wholesale — Centralized Currency & Financial Math Utility (Client)
 *
 * Provides canonical USD money normalization, rounding, validation, and formatting
 * to guarantee end-to-end financial integrity and eliminate floating-point drift.
 */

/**
 * Rounds a numeric money value to exactly 2 decimal places using standard financial rounding.
 * Uses Number.EPSILON to avoid floating-point arithmetic imprecision (e.g. 0.99 * 3).
 *
 * @param {number|string} amount
 * @returns {number} Rounded finite numeric value with at most 2 decimal places
 */
export function roundCurrency(amount) {
  const num = Number(amount)
  if (!Number.isFinite(num)) return 0
  return Math.round((num + Number.EPSILON) * 100) / 100
}

/**
 * Validates whether a value is a legitimate financial amount:
 * - finite number >= 0
 * - not NaN / Infinity
 * - at most 2 decimal places
 *
 * @param {any} amount
 * @returns {boolean}
 */
export function isValidMoney(amount) {
  if (amount === null || amount === undefined || amount === '') return false
  const num = Number(amount)
  if (!Number.isFinite(num) || num < 0) return false
  return Math.abs(Math.round(num * 100) / 100 - num) < 1e-6
}

/**
 * Normalizes an input value into a strictly valid 2-decimal money number.
 * Throws an error if the value is not valid money.
 *
 * @param {number|string} amount
 * @param {string} [fieldName='Amount']
 * @returns {number}
 */
export function normalizeCurrency(amount, fieldName = 'Amount') {
  if (!isValidMoney(amount)) {
    throw new Error(`${fieldName} must be a valid, non-negative monetary amount with at most 2 decimal places`)
  }
  return roundCurrency(amount)
}

/**
 * Formats a monetary amount into a standard USD display string ($X.XX).
 * Always includes exactly 2 decimal places in en-US standard locale.
 *
 * @param {number|string} amount
 * @param {string} [currencySymbol]
 * @returns {string} e.g. "$105.49", "$105.00", "$0.99", "$0.00"
 */
export function formatCurrency(amount, currencySymbol) {
  let symbol = currencySymbol
  if (!symbol) {
    try {
      symbol = useSettingsStore?.getState?.()?.settings?.currencySymbol
    } catch {
      // Fallback
    }
  }
  symbol = symbol || '$'
  const rounded = roundCurrency(amount)

  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rounded)

  return `${symbol}${formatted}`
}

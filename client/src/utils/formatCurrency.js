import { useSettingsStore } from '../stores/useSettingsStore'

/**
 * Universal Wholesale — Centralized Currency & Financial Math Utility (Client)
 *
 * Provides canonical USD money normalization, rounding, validation, formatting,
 * and three-state pricing logic (Discount, Equal, Premium) to guarantee end-to-end
 * financial integrity and eliminate floating-point drift.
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

/**
 * Three-State Pricing Model:
 * 1. DISCOUNT (MRP > Selling Price): Below reference price. Valid savings & discount percent.
 * 2. EQUAL (MRP === Selling Price): No discount, no premium. Zero savings.
 * 3. PREMIUM (MRP < Selling Price): Selling price above reference price. Zero discount, zero savings.
 *
 * Guaranteed Safety:
 * - Never returns negative savings
 * - Never returns negative discount percentages
 * - For EQUAL and PREMIUM, formattedSavings and formattedDiscount are strictly null
 *
 * @param {number|string} mrpInput
 * @param {number|string} sellingPriceInput
 * @returns {{
 *   state: 'discount' | 'equal' | 'premium',
 *   isDiscount: boolean,
 *   isEqual: boolean,
 *   isPremium: boolean,
 *   hasDiscount: boolean,
 *   difference: number,
 *   savings: number,
 *   discountPercent: number,
 *   formattedSavings: string|null,
 *   formattedDiscount: string|null,
 * }}
 */
export function getPricingState(mrpInput, sellingPriceInput) {
  const sellingPrice = roundCurrency(Number(sellingPriceInput) || 0)
  const mrp = mrpInput != null && mrpInput !== '' ? roundCurrency(Number(mrpInput)) : sellingPrice

  if (mrp > sellingPrice) {
    const diff = roundCurrency(mrp - sellingPrice)
    const pct = mrp > 0 ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0
    return {
      state: 'discount',
      isDiscount: true,
      isEqual: false,
      isPremium: false,
      hasDiscount: true,
      difference: diff,
      savings: diff,
      discountPercent: pct,
      formattedSavings: formatCurrency(diff),
      formattedDiscount: `${pct}% OFF`,
    }
  }

  if (mrp < sellingPrice) {
    const diff = roundCurrency(sellingPrice - mrp)
    return {
      state: 'premium',
      isDiscount: false,
      isEqual: false,
      isPremium: true,
      hasDiscount: false,
      difference: diff,
      savings: 0,
      discountPercent: 0,
      formattedSavings: null,
      formattedDiscount: null,
    }
  }

  return {
    state: 'equal',
    isDiscount: false,
    isEqual: true,
    isPremium: false,
    hasDiscount: false,
    difference: 0,
    savings: 0,
    discountPercent: 0,
    formattedSavings: null,
    formattedDiscount: null,
  }
}

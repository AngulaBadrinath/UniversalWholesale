import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { roundCurrency, isValidMoney, normalizeCurrency, formatCurrency } from '../src/utils/money.js'
import { createProductSchema, updateProductSchema } from '../src/validators/product.validator.js'

describe('Phase 4A: Currency & Money Utility Tests', () => {
  describe('formatCurrency', () => {
    it('formats whole numbers to 2 decimal places with $ prefix', () => {
      assert.equal(formatCurrency(100), '$100.00')
      assert.equal(formatCurrency(105), '$105.00')
      assert.equal(formatCurrency(0), '$0.00')
      assert.equal(formatCurrency(1), '$1.00')
    })

    it('formats 1-decimal numbers to 2 decimal places', () => {
      assert.equal(formatCurrency(105.5), '$105.50')
      assert.equal(formatCurrency(12.5), '$12.50')
      assert.equal(formatCurrency(0.5), '$0.50')
    })

    it('formats 2-decimal cents values correctly', () => {
      assert.equal(formatCurrency(0.01), '$0.01')
      assert.equal(formatCurrency(0.05), '$0.05')
      assert.equal(formatCurrency(0.10), '$0.10')
      assert.equal(formatCurrency(0.25), '$0.25')
      assert.equal(formatCurrency(0.99), '$0.99')
      assert.equal(formatCurrency(105.49), '$105.49')
      assert.equal(formatCurrency(199.99), '$199.99')
      assert.equal(formatCurrency(999.99), '$999.99')
      assert.equal(formatCurrency(1999.99), '$1,999.99')
    })

    it('handles null, undefined, NaN gracefully as $0.00', () => {
      assert.equal(formatCurrency(null), '$0.00')
      assert.equal(formatCurrency(undefined), '$0.00')
      assert.equal(formatCurrency(NaN), '$0.00')
    })
  })

  describe('roundCurrency & Floating-Point Safety', () => {
    it('resolves 0.1 + 0.2 floating point drift', () => {
      const sum = 0.1 + 0.2
      assert.equal(roundCurrency(sum), 0.3)
      assert.equal(formatCurrency(sum), '$0.30')
    })

    it('resolves 0.99 * 3 multiplication precision', () => {
      const total = 0.99 * 3
      assert.equal(roundCurrency(total), 2.97)
      assert.equal(formatCurrency(total), '$2.97')
    })

    it('resolves 105.49 * 2 and 105.49 * 3', () => {
      assert.equal(roundCurrency(105.49 * 2), 210.98)
      assert.equal(formatCurrency(105.49 * 2), '$210.98')

      assert.equal(roundCurrency(105.49 * 3), 316.47)
      assert.equal(formatCurrency(105.49 * 3), '$316.47')
    })

    it('resolves 999.99 * 7', () => {
      assert.equal(roundCurrency(999.99 * 7), 6999.93)
      assert.equal(formatCurrency(999.99 * 7), '$6,999.93')
    })
  })

  describe('isValidMoney & Validation Matrix', () => {
    it('accepts valid monetary values', () => {
      const validCases = [0, 0.01, 0.05, 0.10, 0.25, 0.50, 0.99, 1, 1.00, 1.01, 9.99, 10.00, 10.50, 12.50, 99.99, 100.00, 105.49, 199.99, 999.99, 1999.99]
      for (const val of validCases) {
        assert.equal(isValidMoney(val), true, `Expected ${val} to be valid money`)
      }
    })

    it('rejects invalid monetary values', () => {
      const invalidCases = [-0.01, -1, -10, 'abc', NaN, Infinity, -Infinity, 105.999, 199.9999, null, undefined, '']
      for (const val of invalidCases) {
        assert.equal(isValidMoney(val), false, `Expected ${val} to be rejected`)
      }
    })
  })

  describe('Cart Calculation Matrix', () => {
    const testMatrix = [
      { unit: 0.99, qty: 1, expected: 0.99 },
      { unit: 0.99, qty: 2, expected: 1.98 },
      { unit: 0.99, qty: 3, expected: 2.97 },
      { unit: 1.25, qty: 2, expected: 2.50 },
      { unit: 10.50, qty: 3, expected: 31.50 },
      { unit: 105.49, qty: 2, expected: 210.98 },
      { unit: 12.50, qty: 4, expected: 50.00 },
    ]

    for (const { unit, qty, expected } of testMatrix) {
      it(`calculates ${unit} × ${qty} = ${expected}`, () => {
        const lineTotal = roundCurrency(unit * qty)
        assert.equal(lineTotal, expected)
        assert.equal(formatCurrency(lineTotal), formatCurrency(expected))
      })
    }
  })

  describe('Zod Product Validation Schemas', () => {
    it('accepts valid product with cents (MRP=120.99, sellingPrice=105.49)', () => {
      const result = createProductSchema.safeParse({
        name: 'Money Test Product',
        description: 'Test product for Phase 4A cents support',
        images: ['https://example.com/test.jpg'],
        brand: 'Test Brand',
        category: '64b0f0f0f0f0f0f0f0f0f0f0',
        weight: '500g',
        mrp: 120.99,
        sellingPrice: 105.49,
        sku: 'TEST-SKU-001',
      })
      assert.equal(result.success, true)
      if (result.success) {
        assert.equal(result.data.mrp, 120.99)
        assert.equal(result.data.sellingPrice, 105.49)
      }
    })

    it('accepts product with 0.99 price', () => {
      const result = createProductSchema.safeParse({
        name: 'Candy Bar',
        description: 'Delicious snack',
        images: ['https://example.com/snack.jpg'],
        brand: 'SnackCo',
        category: '64b0f0f0f0f0f0f0f0f0f0f0',
        weight: '50g',
        mrp: 1.50,
        sellingPrice: 0.99,
        sku: 'SNACK-001',
      })
      assert.equal(result.success, true)
    })

    it('rejects product with 3 decimal places (e.g. 105.499)', () => {
      const result = createProductSchema.safeParse({
        name: 'Invalid Price Product',
        description: 'Invalid price test',
        images: ['https://example.com/test.jpg'],
        brand: 'Test Brand',
        category: '64b0f0f0f0f0f0f0f0f0f0f0',
        weight: '500g',
        mrp: 120.99,
        sellingPrice: 105.499,
        sku: 'TEST-SKU-002',
      })
      assert.equal(result.success, false)
    })

    it('rejects product with negative price', () => {
      const result = createProductSchema.safeParse({
        name: 'Negative Price Product',
        description: 'Invalid price test',
        images: ['https://example.com/test.jpg'],
        brand: 'Test Brand',
        category: '64b0f0f0f0f0f0f0f0f0f0f0',
        weight: '500g',
        mrp: 120.99,
        sellingPrice: -10,
        sku: 'TEST-SKU-003',
      })
      assert.equal(result.success, false)
    })

    it('accepts product where sellingPrice > mrp in three-state pricing model', () => {
      const result = createProductSchema.safeParse({
        name: 'Premium Price Product',
        description: 'Valid price test where selling price exceeds MRP',
        images: ['https://example.com/test.jpg'],
        brand: 'Test Brand',
        category: '64b0f0f0f0f0f0f0f0f0f0f0',
        weight: '500g',
        mrp: 100.00,
        sellingPrice: 105.49,
        sku: 'TEST-SKU-004',
      })
      assert.equal(result.success, true)
    })
  })
})

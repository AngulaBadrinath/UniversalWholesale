import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  roundCurrency,
  formatCurrency,
  isValidMoney,
  getPricingState,
} from '../src/utils/money.js'
import { createProductSchema, updateProductSchema } from '../src/validators/product.validator.js'

describe('Phase 4A.1: Three-State Pricing Model Tests', () => {
  describe('1. Centralized getPricingState Cases', () => {
    it('Case 1 (Discount): MRP 120.99, Selling 105.49 -> state="discount", savings=15.50, discountPercent=13', () => {
      const res = getPricingState(120.99, 105.49)
      assert.equal(res.state, 'discount')
      assert.equal(res.isDiscount, true)
      assert.equal(res.isEqual, false)
      assert.equal(res.isPremium, false)
      assert.equal(res.hasDiscount, true)
      assert.equal(res.difference, 15.50)
      assert.equal(res.savings, 15.50)
      assert.equal(res.discountPercent, 13)
      assert.equal(res.formattedSavings, '$15.50')
      assert.equal(res.formattedDiscount, '13% OFF')
    })

    it('Case 2 (Equal): MRP 120.99, Selling 120.99 -> state="equal", savings=0, discountPercent=0', () => {
      const res = getPricingState(120.99, 120.99)
      assert.equal(res.state, 'equal')
      assert.equal(res.isDiscount, false)
      assert.equal(res.isEqual, true)
      assert.equal(res.isPremium, false)
      assert.equal(res.hasDiscount, false)
      assert.equal(res.difference, 0)
      assert.equal(res.savings, 0)
      assert.equal(res.discountPercent, 0)
      assert.equal(res.formattedSavings, null)
      assert.equal(res.formattedDiscount, null)
    })

    it('Case 3 (Premium): MRP 120.99, Selling 125.49 -> state="premium", savings=0, discountPercent=0', () => {
      const res = getPricingState(120.99, 125.49)
      assert.equal(res.state, 'premium')
      assert.equal(res.isDiscount, false)
      assert.equal(res.isEqual, false)
      assert.equal(res.isPremium, true)
      assert.equal(res.hasDiscount, false)
      assert.equal(res.difference, 4.50)
      assert.equal(res.savings, 0)
      assert.equal(res.discountPercent, 0)
      assert.equal(res.formattedSavings, null)
      assert.equal(res.formattedDiscount, null)
    })

    it('Case 4 (Cents Premium): MRP 0.99, Selling 1.20 -> state="premium", savings=0, discountPercent=0', () => {
      const res = getPricingState(0.99, 1.20)
      assert.equal(res.state, 'premium')
      assert.equal(res.isDiscount, false)
      assert.equal(res.isEqual, false)
      assert.equal(res.isPremium, true)
      assert.equal(res.hasDiscount, false)
      assert.equal(res.difference, 0.21)
      assert.equal(res.savings, 0)
      assert.equal(res.discountPercent, 0)
      assert.equal(res.formattedSavings, null)
      assert.equal(res.formattedDiscount, null)
    })

    it('Case 5 (Cents Discount): MRP 1.00, Selling 0.99 -> state="discount", savings=0.01, discountPercent=1', () => {
      const res = getPricingState(1.00, 0.99)
      assert.equal(res.state, 'discount')
      assert.equal(res.isDiscount, true)
      assert.equal(res.isEqual, false)
      assert.equal(res.isPremium, false)
      assert.equal(res.hasDiscount, true)
      assert.equal(res.difference, 0.01)
      assert.equal(res.savings, 0.01)
      assert.equal(res.discountPercent, 1)
      assert.equal(res.formattedSavings, '$0.01')
      assert.equal(res.formattedDiscount, '1% OFF')
    })

    it('Case 6 (Cents Equal): MRP 1.00, Selling 1.00 -> state="equal", savings=0, discountPercent=0', () => {
      const res = getPricingState(1.00, 1.00)
      assert.equal(res.state, 'equal')
      assert.equal(res.isDiscount, false)
      assert.equal(res.isEqual, true)
      assert.equal(res.isPremium, false)
      assert.equal(res.hasDiscount, false)
      assert.equal(res.difference, 0)
      assert.equal(res.savings, 0)
      assert.equal(res.discountPercent, 0)
      assert.equal(res.formattedSavings, null)
      assert.equal(res.formattedDiscount, null)
    })
  })

  describe('2. Mandatory Mixed Cart Calculation Test', () => {
    it('Mixed Cart: Product A ($120.99 MRP / $105.49 Selling) + Product B ($0.99 MRP / $1.20 Selling)', () => {
      const cart = [
        { product: { mrp: 120.99, sellingPrice: 105.49 }, quantity: 1 },
        { product: { mrp: 0.99, sellingPrice: 1.20 }, quantity: 1 },
      ]

      // Subtotal uses actual selling prices
      const subtotal = roundCurrency(
        cart.reduce((sum, i) => sum + i.product.sellingPrice * i.quantity, 0),
      )
      assert.equal(subtotal, 106.69)

      // Total discount accumulates ONLY from discount state items
      const totalDiscount = roundCurrency(
        cart.reduce((sum, i) => {
          const pricing = getPricingState(i.product.mrp, i.product.sellingPrice)
          return sum + (pricing.isDiscount ? pricing.savings * i.quantity : 0)
        }, 0),
      )

      assert.equal(totalDiscount, 15.50, 'Total discount must be $15.50, not reduced by premium item')
      assert.notEqual(totalDiscount, 15.29, 'Total discount must NOT be $15.29')
      assert.ok(totalDiscount > 0, 'Discount must be strictly positive')
    })
  })

  describe('3. Critical Negative-Discount Protection', () => {
    it('Never produces negative savings or negative discount strings on premium items', () => {
      const testCases = [
        { mrp: 0.99, selling: 1.20 },
        { mrp: 10.00, selling: 15.99 },
        { mrp: 100.00, selling: 250.00 },
        { mrp: 120.99, selling: 125.49 },
        { mrp: 0, selling: 5.00 },
      ]

      for (const { mrp, selling } of testCases) {
        const res = getPricingState(mrp, selling)
        assert.equal(res.savings, 0, `Savings for MRP ${mrp} vs SP ${selling} must be 0`)
        assert.equal(res.discountPercent, 0, `Discount percent for MRP ${mrp} vs SP ${selling} must be 0`)
        assert.equal(res.formattedSavings, null)
        assert.equal(res.formattedDiscount, null)
        assert.equal(res.hasDiscount, false)
      }
    })
  })

  describe('4. Zod Schema Product Validation (Removal of Ceiling)', () => {
    it('accepts product when sellingPrice > mrp (Premium pricing)', () => {
      const result = createProductSchema.safeParse({
        name: 'Wholesale Premium Product',
        description: 'Product where selling price exceeds MRP reference price',
        images: ['https://example.com/test.jpg'],
        brand: 'Wholesale Brand',
        category: '64b0f0f0f0f0f0f0f0f0f0f0',
        weight: '1 unit',
        mrp: 120.99,
        sellingPrice: 125.49,
        sku: 'PREMIUM-001',
      })
      assert.equal(result.success, true, 'Validation must succeed for sellingPrice > mrp')
      if (result.success) {
        assert.equal(result.data.mrp, 120.99)
        assert.equal(result.data.sellingPrice, 125.49)
      }
    })

    it('accepts product when sellingPrice is 1.20 and mrp is 0.99', () => {
      const result = createProductSchema.safeParse({
        name: 'Candy Premium Pack',
        description: 'Single piece convenience snack item',
        images: ['https://example.com/snack.jpg'],
        brand: 'SnackCo',
        category: '64b0f0f0f0f0f0f0f0f0f0f0',
        weight: '50g',
        mrp: 0.99,
        sellingPrice: 1.20,
        sku: 'PREMIUM-002',
      })
      assert.equal(result.success, true)
    })

    it('accepts product when sellingPrice equals mrp', () => {
      const result = createProductSchema.safeParse({
        name: 'Standard Price Product',
        description: 'Product where selling price equals MRP',
        images: ['https://example.com/test.jpg'],
        brand: 'Standard Brand',
        category: '64b0f0f0f0f0f0f0f0f0f0f0',
        weight: '1 kg',
        mrp: 120.99,
        sellingPrice: 120.99,
        sku: 'EQUAL-001',
      })
      assert.equal(result.success, true)
    })

    it('accepts product when sellingPrice is below mrp', () => {
      const result = createProductSchema.safeParse({
        name: 'Discounted Product',
        description: 'Product where selling price is below MRP',
        images: ['https://example.com/test.jpg'],
        brand: 'Discount Brand',
        category: '64b0f0f0f0f0f0f0f0f0f0f0',
        weight: '500g',
        mrp: 120.99,
        sellingPrice: 105.49,
        sku: 'DISCOUNT-001',
      })
      assert.equal(result.success, true)
    })

    it('updateProductSchema accepts sellingPrice > mrp', () => {
      const result = updateProductSchema.safeParse({
        mrp: 100.00,
        sellingPrice: 150.00,
      })
      assert.equal(result.success, true)
    })

    it('still rejects product with negative prices', () => {
      const result = createProductSchema.safeParse({
        name: 'Negative Product',
        description: 'Negative price test',
        images: ['https://example.com/test.jpg'],
        brand: 'Negative Brand',
        category: '64b0f0f0f0f0f0f0f0f0f0f0',
        weight: '500g',
        mrp: 120.99,
        sellingPrice: -10,
        sku: 'NEG-001',
      })
      assert.equal(result.success, false)
    })

    it('still rejects product with 3 decimal places (e.g. 105.499)', () => {
      const result = createProductSchema.safeParse({
        name: 'Precision Product',
        description: 'Precision test',
        images: ['https://example.com/test.jpg'],
        brand: 'Precision Brand',
        category: '64b0f0f0f0f0f0f0f0f0f0f0',
        weight: '500g',
        mrp: 120.99,
        sellingPrice: 105.499,
        sku: 'PREC-001',
      })
      assert.equal(result.success, false)
    })
  })
})

import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  createOrderSchema,
  validateDeliveryImage,
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
} from '../src/validators/order.validator.js'
import { Order } from '../src/models/Order.js'
import {
  uploadDeliveryReferenceImage,
  deleteDeliveryReferenceImage,
} from '../src/services/cloudinary.service.js'

describe('Delivery Notes Reference Image Feature Tests', () => {
  const sampleValidAddress = {
    businessName: 'Acme Groceries',
    ownerName: 'Alice Smith',
    phone: '(555) 123-4567',
    email: 'alice@example.com',
    line1: '123 Main St',
    city: 'Los Angeles',
    state: 'CA',
    pincode: '90001',
    deliveryNotes: 'Leave near loading dock',
  }

  const sampleItems = [
    {
      product: '60d0fe4f5311236168a109ca',
      quantity: 2,
    },
  ]

  // Helper to generate a small dummy base64 data URI
  const createDummyBase64 = (mimeType, sizeBytes = 100) => {
    const raw = 'A'.repeat(sizeBytes)
    const base64 = Buffer.from(raw).toString('base64')
    return `data:${mimeType};base64,${base64}`
  }

  describe('1. validateDeliveryImage helper tests', () => {
    it('accepts null, undefined, and empty string', () => {
      assert.equal(validateDeliveryImage(null).valid, true)
      assert.equal(validateDeliveryImage(undefined).valid, true)
      assert.equal(validateDeliveryImage('').valid, true)
    })

    it('accepts valid JPEG base64 data URI', () => {
      const img = createDummyBase64('image/jpeg', 2048)
      const res = validateDeliveryImage(img)
      assert.equal(res.valid, true)
      assert.equal(res.mimeType, 'image/jpeg')
    })

    it('accepts valid PNG base64 data URI', () => {
      const img = createDummyBase64('image/png', 4096)
      const res = validateDeliveryImage(img)
      assert.equal(res.valid, true)
      assert.equal(res.mimeType, 'image/png')
    })

    it('accepts valid WEBP base64 data URI', () => {
      const img = createDummyBase64('image/webp', 1024)
      const res = validateDeliveryImage(img)
      assert.equal(res.valid, true)
      assert.equal(res.mimeType, 'image/webp')
    })

    it('rejects PDF document', () => {
      const pdf = createDummyBase64('application/pdf', 1024)
      const res = validateDeliveryImage(pdf)
      assert.equal(res.valid, false)
      assert.match(res.error, /JPG, PNG, or WEBP/i)
    })

    it('rejects SVG image', () => {
      const svg = createDummyBase64('image/svg+xml', 1024)
      const res = validateDeliveryImage(svg)
      assert.equal(res.valid, false)
      assert.match(res.error, /JPG, PNG, or WEBP/i)
    })

    it('rejects plain text and arbitrary files', () => {
      const txt = createDummyBase64('text/plain', 512)
      const res = validateDeliveryImage(txt)
      assert.equal(res.valid, false)
    })

    it('rejects non-data-uri strings', () => {
      const res = validateDeliveryImage('https://malicious-site.com/image.jpg')
      assert.equal(res.valid, false)
    })

    it('rejects oversized image (> 5 MB)', () => {
      // 5.5 MB payload
      const oversized = createDummyBase64('image/jpeg', 5.5 * 1024 * 1024)
      const res = validateDeliveryImage(oversized)
      assert.equal(res.valid, false)
      assert.match(res.error, /5 MB/i)
    })
  })

  describe('2. createOrderSchema Zod Validation Tests', () => {
    it('accepts order without deliveryImage (backward compatibility)', () => {
      const payload = {
        items: sampleItems,
        shippingAddress: sampleValidAddress,
        notes: 'Regular delivery',
      }
      const parsed = createOrderSchema.safeParse(payload)
      assert.equal(parsed.success, true)
    })

    it('accepts order with deliveryImage = null', () => {
      const payload = {
        items: sampleItems,
        shippingAddress: sampleValidAddress,
        deliveryImage: null,
      }
      const parsed = createOrderSchema.safeParse(payload)
      assert.equal(parsed.success, true)
    })

    it('accepts order with valid deliveryImage base64', () => {
      const payload = {
        items: sampleItems,
        shippingAddress: sampleValidAddress,
        deliveryImage: createDummyBase64('image/png', 2048),
      }
      const parsed = createOrderSchema.safeParse(payload)
      assert.equal(parsed.success, true)
    })

    it('rejects order with invalid deliveryImage MIME type (e.g. PDF)', () => {
      const payload = {
        items: sampleItems,
        shippingAddress: sampleValidAddress,
        deliveryImage: createDummyBase64('application/pdf', 2048),
      }
      const parsed = createOrderSchema.safeParse(payload)
      assert.equal(parsed.success, false)
    })

    it('rejects order with oversized deliveryImage', () => {
      const payload = {
        items: sampleItems,
        shippingAddress: sampleValidAddress,
        deliveryImage: createDummyBase64('image/jpeg', 5.5 * 1024 * 1024),
      }
      const parsed = createOrderSchema.safeParse(payload)
      assert.equal(parsed.success, false)
    })
  })

  describe('3. Order Mongoose Schema Fields & Defaults', () => {
    it('contains deliveryImageUrl field with default null', () => {
      const path = Order.schema.path('deliveryImageUrl')
      assert.ok(path, 'deliveryImageUrl path must exist in Order schema')
      assert.equal(path.instance, 'String')
      assert.equal(path.defaultValue, null)
    })

    it('contains deliveryImagePublicId field with default null', () => {
      const path = Order.schema.path('deliveryImagePublicId')
      assert.ok(path, 'deliveryImagePublicId path must exist in Order schema')
      assert.equal(path.instance, 'String')
      assert.equal(path.defaultValue, null)
    })

    it('preserves existing shippingAddress.deliveryNotes field', () => {
      const path = Order.schema.path('shippingAddress.deliveryNotes')
      assert.ok(path, 'shippingAddress.deliveryNotes path must exist')
      assert.equal(path.instance, 'String')
    })
  })

  describe('4. Cloudinary Service Export & Safety', () => {
    it('exports uploadDeliveryReferenceImage function', () => {
      assert.equal(typeof uploadDeliveryReferenceImage, 'function')
    })

    it('exports deleteDeliveryReferenceImage function', () => {
      assert.equal(typeof deleteDeliveryReferenceImage, 'function')
    })

    it('deleteDeliveryReferenceImage handles empty/null publicId gracefully without throwing', async () => {
      const resultNull = await deleteDeliveryReferenceImage(null)
      assert.equal(resultNull, false)
      const resultEmpty = await deleteDeliveryReferenceImage('')
      assert.equal(resultEmpty, false)
    })
  })
})

import { z } from 'zod'
import { isValidUsPhone } from '../utils/phone.js'
import { isValidUsZip } from '../utils/zip.js'

export const addressSchema = z.object({
  businessName: z.string().min(2).max(120),
  ownerName: z.string().min(2).max(60),
  phone: z
    .string()
    .trim()
    .refine((val) => isValidUsPhone(val), 'Please enter a valid 10-digit US phone number'),
  email: z.union([z.literal(''), z.string().email()]).optional().default(''),
  line1: z.string().min(3).max(200),
  line2: z.string().max(200).optional().default(''),
  city: z.string().min(2).max(80),
  state: z.string().min(2).max(80),
  pincode: z
    .string()
    .trim()
    .refine((val) => isValidUsZip(val), 'Please enter a valid 5-digit US ZIP code'),
  deliveryNotes: z.string().max(500).optional().default(''),
  currentLocation: z.string().max(500).optional().default(''),
})

export const locationSchema = z.object({
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  address: z.string().max(500).optional().default(''),
})

export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

export function validateDeliveryImage(source) {
  if (!source) return { valid: true }

  if (typeof source !== 'string') {
    return { valid: false, error: 'Invalid image format.' }
  }

  // Must be a data URI: data:image/xxx;base64,...
  const match = source.match(/^data:([^;]+);base64,([A-Za-z0-9+/=]+)$/)
  if (!match) {
    return { valid: false, error: 'Please upload a JPG, PNG, or WEBP image.' }
  }

  const mimeType = match[1].toLowerCase()
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(mimeType)) {
    return { valid: false, error: 'Please upload a JPG, PNG, or WEBP image.' }
  }

  const base64Data = match[2]
  const byteSize = Math.floor((base64Data.length * 3) / 4)
  if (byteSize > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, error: 'Image size must be 5 MB or smaller.' }
  }

  return { valid: true, mimeType, byteSize }
}

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        product: z.string().min(1, 'Product id is required'),
        quantity: z.number().int().min(1, 'Quantity must be at least 1').max(100),
      }),
    )
    .min(1, 'At least one item is required'),
  shippingAddress: addressSchema,
  location: locationSchema.optional(),
  notes: z.string().max(500).optional().default(''),
  deliveryImage: z
    .union([z.string(), z.null()])
    .optional()
    .refine(
      (val) => {
        if (!val) return true
        const result = validateDeliveryImage(val)
        return result.valid
      },
      (val) => {
        const result = validateDeliveryImage(val)
        return { message: result.error || 'Please upload a valid JPG, PNG, or WEBP image under 5 MB.' }
      },
    ),
})

export const cancelOrderSchema = z.object({
  reason: z.string().min(3, 'Reason is required').max(500),
})

export const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'preparing', 'ready_for_delivery', 'delivered', 'cancelled']),
  note: z.string().max(300).optional().default(''),
})
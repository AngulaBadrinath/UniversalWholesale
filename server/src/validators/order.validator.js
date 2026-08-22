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
})

export const cancelOrderSchema = z.object({
  reason: z.string().min(3, 'Reason is required').max(500),
})

export const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'preparing', 'ready_for_delivery', 'delivered', 'cancelled']),
  note: z.string().max(300).optional().default(''),
})
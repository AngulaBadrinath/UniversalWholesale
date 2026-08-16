import { z } from 'zod'

export const addressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name is too long'),

  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),

  line1: z.string().trim().min(5, 'Address Line 1 is required').max(150),

  line2: z.string().trim().max(150).optional().or(z.literal('')),

  landmark: z.string().trim().max(100).optional().or(z.literal('')),

  city: z.string().trim().min(2, 'City is required').max(60),

  state: z.string().trim().min(2, 'State is required').max(60),

  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),

  label: z.enum(['Home', 'Office', 'Warehouse', 'Other']),

  isDefault: z.boolean(),
})

export const addressDefaultValues = {
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  landmark: '',
  city: '',
  state: '',
  pincode: '',
  label: 'Home',
  isDefault: false,
}

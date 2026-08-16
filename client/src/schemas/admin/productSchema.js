import { z } from 'zod'

export const productSchema = z.object({
  name: z.string().min(2, 'Product name is required'),

  brand: z.string().min(2, 'Brand is required'),

  category: z.string().min(1, 'Select a category'),

  weight: z.string().min(1, 'Weight is required'),

  sku: z.string().min(1, 'SKU is required'),

  mrp: z.coerce.number().positive(),

  sellingPrice: z.coerce.number().positive(),

  stock: z.coerce.number().int().min(0),

  description: z.string().min(5, 'Description is required'),

  isActive: z.boolean().default(true),
})

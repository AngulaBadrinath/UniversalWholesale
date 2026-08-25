import { z } from 'zod'
import { isValidMoney } from '../../utils/formatCurrency.js'

const moneyInputSchema = (fieldName) =>
  z.coerce
    .number({ invalid_type_error: `${fieldName} must be a valid number` })
    .min(0, `${fieldName} cannot be negative`)
    .refine((val) => isValidMoney(val), `${fieldName} cannot have more than 2 decimal places`)

export const productSchema = z
  .object({
    name: z.string().min(2, 'Product name is required'),

    brand: z.string().min(2, 'Brand is required'),

    category: z.string().min(1, 'Select a category'),

    weight: z.string().min(1, 'Weight is required'),

    sku: z.string().min(1, 'SKU is required'),

    mrp: moneyInputSchema('MRP'),

    sellingPrice: moneyInputSchema('Selling price'),

    stock: z.coerce.number().int().min(0),

    description: z.string().min(5, 'Description is required'),

    isActive: z.boolean().default(true),
  })
  .refine((data) => data.sellingPrice <= data.mrp, {
    message: 'Selling price cannot exceed MRP',
    path: ['sellingPrice'],
  })

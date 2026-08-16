import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { productSchema } from '../../schemas/admin/productSchema'

export function useProductForm(product) {
  return useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? '',
      brand: product?.brand ?? '',
      category: product?.category?._id ?? '',
      weight: product?.weight ?? '',
      sku: product?.sku ?? '',
      mrp: product?.mrp ?? '',
      sellingPrice: product?.sellingPrice ?? '',
      stock: product?.stock ?? '',
      description: product?.description ?? '',
      isActive: product?.isActive ?? true,
    },
  })
}

import mongoose from 'mongoose'

import { roundCurrency, getPricingState } from '../utils/money.js'

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    images: [
      {
        type: String,
        required: true,
      },
    ],
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    weight: {
      type: String,
      required: [true, 'Weight is required'],
      trim: true,
    },
    mrp: {
      type: Number,
      required: [true, 'MRP is required'],
      min: [0, 'MRP cannot be negative'],
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [0, 'Selling price cannot be negative'],
    },
    discount: {
      type: Number,
      default: 0,
      min: [0, 'Discount cannot be negative'],
      max: [100, 'Discount cannot exceed 100'],
    },
    stock: {
      type: Number,
      required: [true, 'Stock is required'],
      default: 0,
      min: [0, 'Stock cannot be negative'],
    },
    lowStockThreshold: {
      type: Number,
      default: 10,
      min: [0],
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    tags: [String],
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
)

productSchema.pre('save', function (next) {
  if (this.mrp != null) {
    this.mrp = roundCurrency(this.mrp)
  }
  if (this.sellingPrice != null) {
    this.sellingPrice = roundCurrency(this.sellingPrice)
  }
  if (!this.slug) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + this.sku.toLowerCase()
  }
  // Recalculate discount from mrp/sellingPrice using three-state model
  const pricing = getPricingState(this.mrp, this.sellingPrice)
  if (this.discount == null || this.discount === 0 || !this.isModified('discount')) {
    this.discount = pricing.discountPercent
  } else if (!pricing.isDiscount) {
    this.discount = 0
  }
  next()
})

productSchema.index({ name: 'text', description: 'text', brand: 'text', tags: 'text' })
productSchema.index({ category: 1, isActive: 1 })
productSchema.index({ sellingPrice: 1 })
productSchema.index({ isFeatured: 1, isActive: 1 })

export const Product = mongoose.model('Product', productSchema)
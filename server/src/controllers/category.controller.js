import { Category } from '../models/Category.js'
import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1, order: 1, name: 1 })
  res.json({ success: true, data: { categories } })
})

export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true })
  if (!category) {
    throw new AppError('Category not found', 404)
  }
  res.json({ success: true, data: { category } })
})
import { Product } from '../models/Product.js'
import { Category } from '../models/Category.js'
import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, category, brand, minPrice, maxPrice, minDiscount, inStock, sort, q } = req.query

  const query = { isActive: true, isDeleted: false }

  if (category) {
    const cat = await Category.findOne({ slug: category })
    if (cat) query.category = cat._id
  }
  if (brand) query.brand = brand
  if (minPrice || maxPrice) {
    query.sellingPrice = {}
    if (minPrice) query.sellingPrice.$gte = Number(minPrice)
    if (maxPrice) query.sellingPrice.$lte = Number(maxPrice)
  }
  if (minDiscount) query.discount = { $gte: Number(minDiscount) }
  if (inStock === 'true') query.stock = { $gt: 0 }
  if (inStock === 'false') query.stock = { $lte: 0 }
  if (q) {
    query.$text = { $search: q }
  }

  const sortOptions = {
    price_asc: { sellingPrice: 1 },
    price_desc: { sellingPrice: -1 },
    newest: { createdAt: -1 },
    discount: { discount: -1 },
  }
  const sortBy = sortOptions[sort] || { createdAt: -1 }

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug icon tone')
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(Number(limit)),
    Product.countDocuments(query),
  ])

  res.json({
    success: true,
    data: { products, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } },
  })
})

export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true, isDeleted: false }).populate('category', 'name slug icon tone')
  if (!product) {
    throw new AppError('Product not found', 404)
  }
  res.json({ success: true, data: { product } })
})

export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug icon tone')
  if (!product) {
    throw new AppError('Product not found', 404)
  }
  res.json({ success: true, data: { product } })
})

export const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
  if (!product) {
    throw new AppError('Product not found', 404)
  }
  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
    isDeleted: false,
  })
    .limit(8)
    .populate('category', 'name slug icon tone')
  res.json({ success: true, data: { products: related } })
})

export const getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isFeatured: true, isActive: true, isDeleted: false })
    .limit(12)
    .populate('category', 'name slug icon tone')
  res.json({ success: true, data: { products } })
})

export const getProductSuggestions = asyncHandler(async (req, res) => {
  const { q } = req.query
  if (!q || q.length < 2) {
    return res.json({ success: true, data: { suggestions: [] } })
  }
  const suggestions = await Product.find(
    { $text: { $search: q }, isActive: true, isDeleted: false },
    { score: { $meta: 'textScore' } },
  )
    .sort({ score: { $meta: 'textScore' } })
    .limit(8)
    .select('name brand weight sellingPrice mrp discount images')
  res.json({ success: true, data: { suggestions } })
})
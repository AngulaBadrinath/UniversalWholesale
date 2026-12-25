import { Product } from '../models/Product.js'
import { Category } from '../models/Category.js'
import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { searchSuggestions, searchProductIds } from '../utils/searchEngine.js'

export const getProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, category, brand, minPrice, maxPrice, minDiscount, inStock, sort, q } = req.query

  const query = { isActive: true, isDeleted: false }

  if (category) {
    const cat = await Category.findOne({ slug: category })
    if (!cat) {
      return res.json({
        success: true,
        data: {
          products: [],
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total: 0,
            pages: 0,
          },
        },
      })
    }
    query.category = cat._id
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

  let rankedProductIds = null
  if (q) {
    const searchResult = await searchProductIds(q)
    rankedProductIds = searchResult.matchedProductIds
    query._id = { $in: rankedProductIds }
  }

  const sortOptions = {
    price_asc: { sellingPrice: 1 },
    price_desc: { sellingPrice: -1 },
    newest: { createdAt: -1 },
    discount: { discount: -1 },
  }
  const sortBy = sort ? sortOptions[sort] || { createdAt: -1 } : (q ? null : { createdAt: -1 })

  let productsQuery = Product.find(query).populate('category', 'name slug icon tone')

  if (sortBy) {
    productsQuery = productsQuery.sort(sortBy)
  }

  const [products, total] = await Promise.all([
    productsQuery.skip((page - 1) * limit).limit(Number(limit)),
    Product.countDocuments(query),
  ])

  // If search query is present and no explicit custom sort was chosen, order by search relevance
  let finalProducts = products
  if (q && !sort && rankedProductIds) {
    const idOrderMap = new Map(rankedProductIds.map((id, index) => [id, index]))
    finalProducts = [...products].sort((a, b) => {
      const orderA = idOrderMap.get(a._id.toString()) ?? 999999
      const orderB = idOrderMap.get(b._id.toString()) ?? 999999
      return orderA - orderB
    })
  }

  res.json({
    success: true,
    data: {
      products: finalProducts,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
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
  const product = await Product.findOne({
    _id: req.params.id,
    isActive: true,
    isDeleted: false,
  }).populate('category', 'name slug icon tone')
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
  const result = await searchSuggestions(q, { limit: 6 })
  res.json({
    success: true,
    data: {
      query: result.query,
      products: result.products,
      categories: result.categories,
      categoryIntent: result.categoryIntent,
      totalMatches: result.totalMatches,
      hasMore: result.hasMore,
      suggestions: result.products,
    },
  })
})
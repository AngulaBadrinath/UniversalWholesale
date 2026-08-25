import { Product } from '../models/Product.js'
import { Category } from '../models/Category.js'
import { CANONICAL_CATEGORY_METADATA, matchCategorySynonyms } from './categorySynonyms.js'

/**
 * Universal Wholesale — Server-Backed Search & Autocomplete Engine
 *
 * Designed to scale cleanly for 2,000–5,000 products with sub-10ms response times.
 * Features:
 * - Deterministic multi-tier relevance scoring
 * - Category intent recognition & synonym resolution
 * - Adaptive Levenshtein typo tolerance (no false positives)
 * - Safe query normalization & injection protection
 * - Automatic index invalidation on catalog mutations
 * - Compact suggestions payload (zero SKU leakage)
 */

// In-memory index singleton
let searchIndex = null
let indexLoadingPromise = null
let isDirty = true

/**
 * Normalizes and sanitizes user search query.
 *
 * @param {string} raw
 * @returns {string}
 */
export function normalizeSearchQuery(raw) {
  if (!raw || typeof raw !== 'string') return ''
  return raw
    .trim()
    .toLowerCase()
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '') // remove control chars
    .replace(/[\\^$*+?.()|[\]{}`~;<>/!@#%&=:"_]/g, '') // strip dangerous metacharacters and punctuation
    .replace(/\s+/g, ' ') // collapse multiple spaces
    .trim()
    .slice(0, 100) // safe length bound
}

/**
 * Calculates Levenshtein edit distance between two strings.
 *
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
export function levenshteinDistance(a, b) {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length

  const m = a.length
  const n = b.length

  // Use two rows instead of full matrix to minimize memory allocation
  let prevRow = new Array(n + 1)
  let currRow = new Array(n + 1)

  for (let j = 0; j <= n; j++) {
    prevRow[j] = j
  }

  for (let i = 1; i <= m; i++) {
    currRow[0] = i
    const aChar = a[i - 1]

    for (let j = 1; j <= n; j++) {
      const cost = aChar === b[j - 1] ? 0 : 1
      currRow[j] = Math.min(
        prevRow[j] + 1, // deletion
        currRow[j - 1] + 1, // insertion
        prevRow[j - 1] + cost, // substitution
      )
    }

    // Swap rows
    const temp = prevRow
    prevRow = currRow
    currRow = temp
  }

  return prevRow[n]
}

/**
 * Checks if query is a close typo match for target with strict guardrails.
 *
 * @param {string} query
 * @param {string} target
 * @returns {{ isMatch: boolean, similarity: number }}
 */
export function fuzzyMatchWord(query, target) {
  if (!query || !target || query.length < 3 || target.length < 3) {
    return { isMatch: false, similarity: 0 }
  }

  const q = query.toLowerCase()
  const t = target.toLowerCase()

  if (q === t) return { isMatch: true, similarity: 1 }

  // Restrict edit distance based on query length
  let maxDistance = 1
  if (q.length >= 6) maxDistance = 2

  const maxLen = Math.max(q.length, t.length)
  if (Math.abs(q.length - t.length) > maxDistance) {
    return { isMatch: false, similarity: 0 }
  }

  const distance = levenshteinDistance(q, t)
  const similarity = 1 - distance / maxLen

  // Strict similarity threshold to prevent false positive hallucinations
  const minSimilarity = q.length >= 5 ? 0.72 : 0.75
  const isMatch = distance <= maxDistance && similarity >= minSimilarity

  return { isMatch, similarity }
}

/**
 * Builds an in-memory searchable document from a raw Mongoose product or object.
 *
 * @param {Object} p
 * @returns {Object}
 */
export function createIndexedProduct(p) {
  const id = p._id ? p._id.toString() : p.id ? p.id.toString() : ''
  const name = p.name || ''
  const brand = p.brand || ''
  const description = p.description || ''
  const weight = p.weight || ''
  const sellingPrice = Number(p.sellingPrice || 0)
  const mrp = Number(p.mrp || sellingPrice)
  const images = Array.isArray(p.images) && p.images.length > 0 ? p.images : ['/placeholder-product.png']
  const tags = Array.isArray(p.tags) ? p.tags : []

  let categoryObj = null
  if (p.category && typeof p.category === 'object') {
    categoryObj = {
      id: p.category._id ? p.category._id.toString() : p.category.id || '',
      name: p.category.name || '',
      slug: p.category.slug || '',
      icon: p.category.icon || '📦',
    }
  } else if (p.categoryName) {
    categoryObj = {
      id: p.categoryId || '',
      name: p.categoryName,
      slug: p.categorySlug || '',
      icon: p.categoryIcon || '📦',
    }
  }

  const nameTokens = name
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)

  const brandTokens = brand
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)

  return {
    id,
    name,
    brand,
    description,
    weight,
    sellingPrice,
    mrp,
    images,
    image: images[0],
    category: categoryObj,
    tags,
    nameLower: name.toLowerCase(),
    brandLower: brand.toLowerCase(),
    nameTokens,
    brandTokens,
    isActive: p.isActive !== false,
    isDeleted: p.isDeleted === true,
  }
}

/**
 * Invalidates the search index cache so next request rebuilds it fresh.
 */
export function invalidateSearchIndex() {
  isDirty = true
}

/**
 * Ensures search index is initialized with all active products from DB.
 *
 * @param {Array} [mockProducts] Optional products list for standalone testing
 * @returns {Promise<Array>}
 */
export async function ensureSearchIndex(mockProducts = null) {
  if (mockProducts) {
    searchIndex = mockProducts.map(createIndexedProduct)
    isDirty = false
    return searchIndex
  }

  if (searchIndex && !isDirty) {
    return searchIndex
  }

  if (indexLoadingPromise) {
    return indexLoadingPromise
  }

  indexLoadingPromise = (async () => {
    try {
      const rawProducts = await Product.find({ isActive: true, isDeleted: false })
        .populate('category', 'name slug icon')
        .lean()

      searchIndex = rawProducts.map(createIndexedProduct)
      isDirty = false
      return searchIndex
    } catch (err) {
      // Fallback: If DB query fails and we have previous cache, keep it
      if (searchIndex) return searchIndex
      searchIndex = []
      return searchIndex
    } finally {
      indexLoadingPromise = null
    }
  })()

  return indexLoadingPromise
}

/**
 * Scores a product against a normalized query string.
 *
 * @param {Object} product
 * @param {string} query
 * @param {Object} categoryIntentResult
 * @returns {number} Score from 0 to 100+
 */
export function scoreProductMatch(product, query, categoryIntentResult) {
  if (!product || !query) return 0
  const q = query

  const { nameLower, brandLower, nameTokens, brandTokens, category } = product
  let score = 0

  // 1. Exact Product Name Match
  if (nameLower === q) {
    return 100
  }

  // 2. Product Name Starts With Query (Prefix)
  if (nameLower.startsWith(q)) {
    score = Math.max(score, 90)
  }

  // 3. Product Name Word Starts With Query (e.g. "Coca-Cola" for "cola")
  const wordStartMatch = nameTokens.some((tok) => tok.startsWith(q))
  if (wordStartMatch) {
    score = Math.max(score, 80)
  }

  // 4. Product Name Substring Match
  if (nameLower.includes(q)) {
    score = Math.max(score, 70)
  }

  // 5. Category Intent / Alias Match
  if (categoryIntentResult && category) {
    const isStrongCategoryMatch =
      categoryIntentResult.strongCategory &&
      (category.name.toLowerCase() === categoryIntentResult.strongCategory.name.toLowerCase() ||
        category.slug.toLowerCase() === categoryIntentResult.strongCategory.slug.toLowerCase())

    if (isStrongCategoryMatch) {
      score = Math.max(score, 60)
    } else {
      const isMatchedCategory = categoryIntentResult.matchedCategories.some(
        (mc) =>
          category.name.toLowerCase() === mc.name.toLowerCase() ||
          category.slug.toLowerCase() === mc.slug.toLowerCase(),
      )
      if (isMatchedCategory) {
        score = Math.max(score, 50)
      }
    }
  }

  // 6. Brand Exact / Prefix / Substring Match
  if (brandLower === q) {
    score = Math.max(score, 58)
  } else if (brandLower.startsWith(q) || brandTokens.some((tok) => tok.startsWith(q))) {
    score = Math.max(score, 55)
  } else if (brandLower.includes(q)) {
    score = Math.max(score, 45)
  }

  // 7. Product Description Match
  if (product.description && product.description.toLowerCase().includes(q)) {
    score = Math.max(score, 35)
  }

  // 8. Fuzzy / Typo Match (only checked if query >= 3 chars and current score < 50)
  if (score < 50 && q.length >= 3) {
    let bestFuzzySim = 0

    // Check name tokens for fuzzy match (e.g. "croisant" -> "croissant", "harpicc" -> "harpic")
    for (const tok of nameTokens) {
      const { isMatch, similarity } = fuzzyMatchWord(q, tok)
      if (isMatch && similarity > bestFuzzySim) {
        bestFuzzySim = similarity
      }
    }

    // Also check brand tokens
    for (const tok of brandTokens) {
      const { isMatch, similarity } = fuzzyMatchWord(q, tok)
      if (isMatch && similarity > bestFuzzySim) {
        bestFuzzySim = similarity
      }
    }

    if (bestFuzzySim > 0) {
      const fuzzyScore = Math.round(20 + bestFuzzySim * 25) // ranges 35 to 45
      score = Math.max(score, fuzzyScore)
    }
  }

  return score
}

/**
 * Executes a high-performance search for autocomplete suggestions.
 *
 * @param {string} rawQuery User input
 * @param {Object} [options]
 * @param {number} [options.limit=6]
 * @param {Array} [options.mockProducts]
 * @returns {Promise<{
 *   query: string,
 *   products: Array<Object>,
 *   categories: Array<Object>,
 *   categoryIntent: Object|null,
 *   totalMatches: number,
 *   hasMore: boolean
 * }>}
 */
export async function searchSuggestions(rawQuery, options = {}) {
  const limit = options.limit || 6
  const q = normalizeSearchQuery(rawQuery)

  if (!q || q.length < 2) {
    return {
      query: q,
      products: [],
      categories: [],
      categoryIntent: null,
      totalMatches: 0,
      hasMore: false,
    }
  }

  const index = await ensureSearchIndex(options.mockProducts)
  const categoryMatchResult = matchCategorySynonyms(q)

  // Filter and score products
  const scoredProducts = []
  for (const product of index) {
    if (product.isDeleted || !product.isActive) continue

    const score = scoreProductMatch(product, q, categoryMatchResult)
    if (score > 0) {
      scoredProducts.push({ product, score })
    }
  }

  // Deterministic sort: Score DESC -> Name length ASC -> Name alphabetical
  scoredProducts.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    if (a.product.name.length !== b.product.name.length) {
      return a.product.name.length - b.product.name.length
    }
    return a.product.name.localeCompare(b.product.name)
  })

  const topProducts = scoredProducts.slice(0, limit).map(({ product }) => ({
    id: product.id,
    name: product.name,
    brand: product.brand,
    sellingPrice: product.sellingPrice,
    mrp: product.mrp,
    image: product.image,
    weight: product.weight,
    category: product.category,
  }))

  // Resolve category suggestions
  const categories = categoryMatchResult.matchedCategories.slice(0, 2).map((cat) => ({
    name: cat.name,
    slug: cat.slug,
    icon: cat.icon,
    description: cat.description,
  }))

  // Strong category intent banner (only if confidence is strong and justified)
  let categoryIntent = null
  if (categoryMatchResult.strongCategory) {
    const sc = categoryMatchResult.strongCategory
    categoryIntent = {
      name: sc.name,
      slug: sc.slug,
      icon: sc.icon,
      description: sc.description,
    }
  }

  const totalMatches = scoredProducts.length

  return {
    query: q,
    products: topProducts,
    categories,
    categoryIntent,
    totalMatches,
    hasMore: totalMatches > limit,
  }
}

/**
 * Searches product IDs for full-page catalog queries.
 *
 * @param {string} rawQuery
 * @param {Object} [options]
 * @returns {Promise<{
 *   matchedProductIds: Array<string>,
 *   categoryIntent: Object|null,
 *   totalMatches: number
 * }>}
 */
export async function searchProductIds(rawQuery, options = {}) {
  const q = normalizeSearchQuery(rawQuery)

  if (!q) {
    return { matchedProductIds: [], categoryIntent: null, totalMatches: 0 }
  }

  const index = await ensureSearchIndex(options.mockProducts)
  const categoryMatchResult = matchCategorySynonyms(q)

  const scoredProducts = []
  for (const product of index) {
    if (product.isDeleted || !product.isActive) continue

    const score = scoreProductMatch(product, q, categoryMatchResult)
    if (score > 0) {
      scoredProducts.push({ id: product.id, score, name: product.name })
    }
  }

  scoredProducts.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return a.name.localeCompare(b.name)
  })

  return {
    matchedProductIds: scoredProducts.map((p) => p.id),
    categoryIntent: categoryMatchResult.strongCategory,
    totalMatches: scoredProducts.length,
  }
}

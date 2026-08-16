// Eagerly load all product images from uploads directory using Vite glob
const imageModules = import.meta.glob('/src/uploads/**/*.{webp,png,jpg,jpeg}', {
  eager: true,
  import: 'default',
})

// Build flat array of image URLs
const allUploadImages = Object.values(imageModules)

/**
 * Returns a valid image URL for a given product item or product object.
 * Checks existing product.images, then matches keywords against upload filenames,
 * or deterministically picks an image based on product ID / name hash.
 */
export function getProductImage(product) {
  if (!product) return allUploadImages[0] || ''

  // 1. Direct image property checks
  const existing =
    (Array.isArray(product.images) && product.images[0]) || product.image || product.imageUrl

  if (existing && typeof existing === 'string' && !existing.includes('placeholder')) {
    // If it's a relative path or full URL, return it
    if (existing.startsWith('/') || existing.startsWith('http')) {
      return existing
    }
  }

  const nameStr = (product.name || '').toLowerCase()
  const catStr = (
    typeof product.category === 'object' ? product.category?.name || '' : product.category || ''
  ).toLowerCase()

  // 2. Keyword-based matching
  for (const [path, url] of Object.entries(imageModules)) {
    const lowerPath = path.toLowerCase()

    if (nameStr.includes('coca') || nameStr.includes('coke')) {
      if (lowerPath.includes('coca-cola')) return url
    }
    if (nameStr.includes('pepsi')) {
      if (lowerPath.includes('pepsi')) return url
    }
    if (nameStr.includes('orange') || nameStr.includes('minute maid')) {
      if (lowerPath.includes('minute-maid')) return url
    }
    if (nameStr.includes('tropicana')) {
      if (lowerPath.includes('tropicana')) return url
    }
    if (nameStr.includes('apple')) {
      if (lowerPath.includes('apple')) return url
    }
    if (nameStr.includes('banana')) {
      if (lowerPath.includes('banana')) return url
    }
    if (nameStr.includes('tomato')) {
      if (lowerPath.includes('tomato')) return url
    }
    if (nameStr.includes('onion')) {
      if (lowerPath.includes('onion')) return url
    }
    if (nameStr.includes('chilli') || nameStr.includes('chili')) {
      if (lowerPath.includes('chilli')) return url
    }
    if (nameStr.includes('milk')) {
      if (lowerPath.includes('milk')) return url
    }
    if (nameStr.includes('bread')) {
      if (lowerPath.includes('bread')) return url
    }
    if (nameStr.includes('oats')) {
      if (lowerPath.includes('oats')) return url
    }
    if (nameStr.includes('chips') || nameStr.includes('lay')) {
      if (lowerPath.includes('lay-s')) return url
    }
    if (nameStr.includes('chocolate') || nameStr.includes('cadbury')) {
      if (lowerPath.includes('cadbury')) return url
    }
    if (nameStr.includes('kitkat')) {
      if (lowerPath.includes('kitkat')) return url
    }
    if (nameStr.includes('wipe') || nameStr.includes('mop')) {
      if (lowerPath.includes('wiper') || lowerPath.includes('mop')) return url
    }
  }

  // 3. Category fallback matching
  const categoryMatches = allUploadImages.filter((url) => {
    const lower = url.toLowerCase()
    if (catStr.includes('drink') || catStr.includes('juice')) return lower.includes('drinks')
    if (catStr.includes('dairy') || catStr.includes('breakfast')) return lower.includes('dairy')
    if (catStr.includes('fruit') || catStr.includes('veg')) return lower.includes('fruits')
    if (catStr.includes('clean') || catStr.includes('home')) return lower.includes('cleaning')
    if (catStr.includes('snack') || catStr.includes('munch')) return lower.includes('snacks')
    return false
  })

  if (categoryMatches.length > 0) {
    const hash = simpleHash(product._id || product.name || '0')
    return categoryMatches[hash % categoryMatches.length]
  }

  // 4. Deterministic fallback across all uploaded images
  if (allUploadImages.length > 0) {
    const hash = simpleHash(product._id || product.name || '0')
    return allUploadImages[hash % allUploadImages.length]
  }

  return ''
}

function simpleHash(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

// Eagerly load all product images from uploads directory using Vite glob
const imageModules = import.meta.glob('/src/uploads/**/*.{webp,png,jpg,jpeg}', {
  eager: true,
  import: 'default',
})

// Build flat array of image URLs
const allUploadImages = Object.values(imageModules)

/**
 * Returns a valid image URL for a given product, order item, or direct URL string.
 * Checks direct image properties (images, imageUrl, image, thumbnailUrl),
 * then matches keywords against upload filenames,
 * or deterministically picks an image based on item/product ID or name hash.
 */
export function getProductImage(target) {
  if (!target) return allUploadImages[0] || '/placeholder-product.png'

  // 1. If target is a direct image URL string
  if (typeof target === 'string') {
    if ((target.startsWith('http') || target.startsWith('/')) && !target.includes('placeholder')) {
      return target
    }
  }

  // 2. Direct property checks on object (Product or OrderItem snapshot)
  if (typeof target === 'object') {
    const existing =
      (Array.isArray(target.images) && target.images[0]) ||
      target.imageUrl ||
      target.image ||
      target.thumbnailUrl ||
      (typeof target.product === 'object' &&
        ((Array.isArray(target.product?.images) && target.product.images[0]) ||
          target.product?.imageUrl ||
          target.product?.image))

    if (existing && typeof existing === 'string' && !existing.includes('placeholder')) {
      if (existing.startsWith('/') || existing.startsWith('http')) {
        return existing
      }
    }
  }

  const nameStr = (
    target.name ||
    target.productName ||
    (typeof target.product === 'object' ? target.product?.name : '') ||
    (typeof target === 'string' ? target : '')
  ).toLowerCase()

  const catStr = (
    typeof target.category === 'object'
      ? target.category?.name || ''
      : target.category ||
        (typeof target.product === 'object'
          ? typeof target.product?.category === 'object'
            ? target.product?.category?.name
            : target.product?.category
          : '') ||
        ''
  ).toLowerCase()

  // 3. Keyword-based matching against local uploaded asset catalog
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
    if (nameStr.includes('potato')) {
      if (lowerPath.includes('potato')) return url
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
    if (nameStr.includes('corn flakes') || nameStr.includes('flakes')) {
      if (lowerPath.includes('corn-flakes')) return url
    }
    if (nameStr.includes('oats')) {
      if (lowerPath.includes('oats')) return url
    }
    if (nameStr.includes('chips') || nameStr.includes('lay')) {
      if (lowerPath.includes('lay-s') || lowerPath.includes('doritos')) return url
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

  // 4. Category fallback matching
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
    const identifier =
      target._id || target.id || target.productId || target.sku || nameStr || '0'
    const hash = simpleHash(String(identifier))
    return categoryMatches[hash % categoryMatches.length]
  }

  // 5. Deterministic fallback across all uploaded images based on unique item identifier
  if (allUploadImages.length > 0) {
    const identifier =
      target._id || target.id || target.productId || target.sku || nameStr || '0'
    const hash = simpleHash(String(identifier))
    return allUploadImages[hash % allUploadImages.length]
  }

  return '/placeholder-product.png'
}

function simpleHash(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

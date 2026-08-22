const GENERIC_PLACEHOLDER = '/placeholder-product.svg'

/**
 * Returns a valid image URL for a given product, order item, or direct URL string.
 * Strictly resolves the entity's OWN image reference.
 * Returns a generic neutral placeholder ONLY if no valid image exists.
 * A product NEVER receives an image based on keyword matching, category fallback, or another product's asset.
 */
export function getProductImage(target) {
  if (!target) return GENERIC_PLACEHOLDER

  // 1. If target is a direct image URL string
  if (typeof target === 'string') {
    const trimmed = target.trim()
    if (!trimmed) return GENERIC_PLACEHOLDER
    if (trimmed.includes('placehold.co') || trimmed === '/placeholder-product.png') {
      return GENERIC_PLACEHOLDER
    }
    if (
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('data:') ||
      trimmed.startsWith('blob:') ||
      trimmed.startsWith('/')
    ) {
      return trimmed
    }
    return GENERIC_PLACEHOLDER
  }

  // 2. Direct property checks on object (Product or OrderItem snapshot)
  if (typeof target === 'object') {
    const candidates = [
      Array.isArray(target.images) ? target.images[0] : null,
      target.imageUrl,
      target.image,
      target.thumbnailUrl,
      target.productImage,
      target.secure_url,
      // Nested product reference
      typeof target.product === 'object' && target.product
        ? (Array.isArray(target.product.images) ? target.product.images[0] : null) ||
          target.product.imageUrl ||
          target.product.image ||
          target.product.thumbnailUrl
        : null,
    ]

    for (const cand of candidates) {
      if (cand && typeof cand === 'string') {
        const trimmed = cand.trim()
        if (trimmed) {
          if (trimmed.includes('placehold.co') || trimmed === '/placeholder-product.png') {
            continue
          }
          if (
            trimmed.startsWith('http://') ||
            trimmed.startsWith('https://') ||
            trimmed.startsWith('data:') ||
            trimmed.startsWith('blob:') ||
            trimmed.startsWith('/')
          ) {
            return trimmed
          }
        }
      }
    }
  }

  return GENERIC_PLACEHOLDER
}


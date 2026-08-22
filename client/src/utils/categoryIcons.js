/**
 * Universal Wholesale — Category Icons & Fallbacks
 * High-quality deterministic category icons for all 13 canonical wholesale categories.
 */

export const CANONICAL_CATEGORY_ICONS = {
  'soft-drinks': {
    icon: '🥤',
    tone: 'blue',
    label: 'Soft Drinks',
    color: '#0284c7',
  },
  'produce-meat-dairy': {
    icon: '🥩',
    tone: 'emerald',
    label: 'Produce, Meat & Dairy',
    color: '#059669',
  },
  'candy-cookies-cakes-chips': {
    icon: '🍪',
    tone: 'amber',
    label: 'Candy, Cookies, Cakes & Chips',
    color: '#d97706',
  },
  'restaurant-single-use-supplies': {
    icon: '🥡',
    tone: 'orange',
    label: 'Restaurant & Single-Use Supplies',
    color: '#ea580c',
  },
  'electronics': {
    icon: '⚡',
    tone: 'yellow',
    label: 'Electronics',
    color: '#ca8a04',
  },
  'pharmacy-healthcare': {
    icon: '💊',
    tone: 'red',
    label: 'Pharmacy & Healthcare',
    color: '#dc2626',
  },
  'tobacco-rolling-papers-accessories': {
    icon: '🚬',
    tone: 'stone',
    label: 'Tobacco, Rolling Papers & Accessories',
    color: '#78716c',
  },
  'fashion-beauty': {
    icon: '💄',
    tone: 'pink',
    label: 'Fashion & Beauty',
    color: '#db2777',
  },
  'household-essentials': {
    icon: '🧼',
    tone: 'cyan',
    label: 'Household Essentials',
    color: '#0891b2',
  },
  'special-items': {
    icon: '✨',
    tone: 'purple',
    label: 'Special Items',
    color: '#9333ea',
  },
  'toys-games': {
    icon: '🎲',
    tone: 'indigo',
    label: 'Toys & Games',
    color: '#4f46e5',
  },
  'automotive': {
    icon: '🚗',
    tone: 'zinc',
    label: 'Automotive',
    color: '#52525b',
  },
  'other-products': {
    icon: '📦',
    tone: 'lime',
    label: 'Other Products',
    color: '#65a30d',
  },
}

/**
 * Returns the deterministic fallback emoji/icon for a given category slug or name.
 * @param {string} slugOrName
 * @returns {string} e.g. "🥤"
 */
export function getCategoryFallbackIcon(slugOrName) {
  if (!slugOrName) return '📦'
  const key = String(slugOrName)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

  return CANONICAL_CATEGORY_ICONS[key]?.icon || '📦'
}

/**
 * Returns the theme tone/color for a given category.
 * @param {string} slugOrName
 * @returns {string} e.g. "blue", "emerald", "lime"
 */
export function getCategoryTone(slugOrName) {
  if (!slugOrName) return 'lime'
  const key = String(slugOrName)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

  return CANONICAL_CATEGORY_ICONS[key]?.tone || 'lime'
}

/**
 * Returns the display icon or image URL for a category object.
 * @param {Object} category
 * @returns {{ type: 'image'|'icon', src: string }}
 */
export function getCategoryIconData(category) {
  if (!category) {
    return { type: 'icon', src: '📦' }
  }

  const iconUrl = category.iconUrl || category.image
  if (iconUrl && typeof iconUrl === 'string' && (iconUrl.startsWith('http') || iconUrl.startsWith('data:'))) {
    return { type: 'image', src: iconUrl }
  }

  const fallback = category.icon || getCategoryFallbackIcon(category.slug || category.name)
  return { type: 'icon', src: fallback }
}

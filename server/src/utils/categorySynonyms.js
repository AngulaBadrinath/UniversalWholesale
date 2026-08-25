/**
 * Universal Wholesale — Canonical Category Search Metadata & Synonyms
 * 
 * Provides centralized search aliases for all 13 canonical categories.
 * 
 * Architecture:
 * - strongAliases: Specific category concepts that trigger Category Intent banners & category routing
 *   (e.g., "beverages", "cold drinks", "soda" -> Soft Drinks).
 * - weakAliases: Product/general terms associated with the category that boost relevance
 *   without falsely claiming exclusive category intent over exact product matches.
 */

export const CANONICAL_CATEGORY_METADATA = [
  {
    name: 'Soft Drinks',
    slug: 'soft-drinks',
    icon: '🥤',
    description: 'Beverages, sodas, juices & cold drink products',
    strongAliases: [
      'soft drink',
      'soft drinks',
      'beverage',
      'beverages',
      'cold drink',
      'cold drinks',
      'soda',
      'sodas',
      'refreshment',
      'refreshments',
      'carbonated drink',
      'carbonated drinks',
      'fizzy drink',
      'fizzy drinks',
    ],
    weakAliases: [
      'drink',
      'drinks',
      'juice',
      'juices',
      'water',
      'cola',
      'pepsi',
      'coke',
      'energy drink',
      'iced tea',
      'sparkling water',
    ],
  },
  {
    name: 'Produce, Meat & Dairy',
    slug: 'produce-meat-dairy',
    icon: '🥩',
    description: 'Fresh vegetables, meats, poultry & dairy essentials',
    strongAliases: [
      'produce',
      'meat',
      'meats',
      'dairy',
      'fresh produce',
      'fruits and vegetables',
      'vegetables',
      'poultry',
    ],
    weakAliases: [
      'fruit',
      'fruits',
      'veggie',
      'veggies',
      'milk',
      'cheese',
      'yogurt',
      'curd',
      'paneer',
      'butter',
      'eggs',
      'egg',
      'chicken',
      'fresh',
    ],
  },
  {
    name: 'Candy, Cookies, Cakes & Chips',
    slug: 'candy-cookies-cakes-chips',
    icon: '🍪',
    description: 'Snacks, confectionery, bakery, cookies & chips',
    strongAliases: [
      'candy',
      'candies',
      'cookies',
      'cookie',
      'cakes',
      'cake',
      'chips',
      'chip',
      'confectionery',
      'baked goods',
      'sweets',
    ],
    weakAliases: [
      'snack',
      'snacks',
      'sweet',
      'chocolate',
      'chocolates',
      'biscuit',
      'biscuits',
      'croissant',
      'croissants',
      'bakery',
      'wafers',
      'crisps',
      'pastry',
    ],
  },
  {
    name: 'Restaurant & Single-Use Supplies',
    slug: 'restaurant-single-use-supplies',
    icon: '🥡',
    description: 'Food containers, disposable cutlery, packaging & supplies',
    strongAliases: [
      'restaurant supplies',
      'restaurant supply',
      'single use supplies',
      'single use',
      'disposables',
      'disposable supplies',
      'food packaging',
      'takeout supplies',
    ],
    weakAliases: [
      'containers',
      'container',
      'cups',
      'cup',
      'plates',
      'plate',
      'napkins',
      'napkin',
      'packaging',
      'cutlery',
      'takeout',
      'straws',
      'straw',
      'boxes',
      'foil',
      'wrap',
    ],
  },
  {
    name: 'Electronics',
    slug: 'electronics',
    icon: '⚡',
    description: 'Cables, chargers, batteries & portable electronic accessories',
    strongAliases: [
      'electronics',
      'electronic',
      'electronic accessories',
      'gadgets',
    ],
    weakAliases: [
      'cables',
      'cable',
      'chargers',
      'charger',
      'batteries',
      'battery',
      'adapter',
      'adapters',
      'power bank',
      'usb',
    ],
  },
  {
    name: 'Pharmacy & Healthcare',
    slug: 'pharmacy-healthcare',
    icon: '💊',
    description: 'Over-the-counter medicine, first aid, supplements & healthcare',
    strongAliases: [
      'pharmacy',
      'healthcare',
      'health care',
      'medicines',
      'medicine',
      'first aid',
      'medical supplies',
    ],
    weakAliases: [
      'health',
      'wellness',
      'pain relief',
      'hajmola',
      'pills',
      'pill',
      'supplements',
      'supplement',
      'bandages',
      'antiseptic',
      'ayurvedic',
      'digestive',
    ],
  },
  {
    name: 'Tobacco, Rolling Papers & Accessories',
    slug: 'tobacco-rolling-papers-accessories',
    icon: '🚬',
    description: 'Rolling papers, lighters, wraps & smoking accessories',
    strongAliases: [
      'tobacco',
      'rolling papers',
      'rolling paper',
      'smoking accessories',
      'smoke accessories',
      'cigar accessories',
    ],
    weakAliases: [
      'cigarettes',
      'cigars',
      'raw papers',
      'lighter',
      'lighters',
      'wraps',
      'wrap',
      'cones',
      'cone',
      'filter tips',
    ],
  },
  {
    name: 'Fashion & Beauty',
    slug: 'fashion-beauty',
    icon: '💄',
    description: 'Cosmetics, skincare, personal care & beauty accessories',
    strongAliases: [
      'fashion and beauty',
      'fashion & beauty',
      'beauty',
      'cosmetics',
      'skincare',
      'skin care',
      'personal care',
    ],
    weakAliases: [
      'haircare',
      'hair care',
      'perfume',
      'deodorant',
      'lotion',
      'soap',
      'body wash',
      'shampoo',
      'cream',
      'beauty products',
    ],
  },
  {
    name: 'Household Essentials',
    slug: 'household-essentials',
    icon: '🧼',
    description: 'Cleaning agents, detergents, paper products & home supplies',
    strongAliases: [
      'household essentials',
      'household',
      'cleaning supplies',
      'cleaning essentials',
      'home essentials',
      'janitorial supplies',
    ],
    weakAliases: [
      'cleaning',
      'cleaner',
      'cleaners',
      'detergent',
      'detergents',
      'harpic',
      'paper towel',
      'paper towels',
      'toilet paper',
      'dishwash',
      'handwash',
      'trash bags',
      'garbage bags',
      'air freshener',
      'bleach',
      'disinfectant',
    ],
  },
  {
    name: 'Special Items',
    slug: 'special-items',
    icon: '✨',
    description: 'Seasonal products, festive novelties, gift items & specials',
    strongAliases: [
      'special items',
      'seasonal items',
      'seasonal',
      'festive items',
      'festive',
    ],
    weakAliases: [
      'gifts',
      'gift',
      'novelty',
      'specials',
      'holiday',
      'event',
      'decorations',
    ],
  },
  {
    name: 'Toys & Games',
    slug: 'toys-games',
    icon: '🎲',
    description: 'Board games, card games, toys & recreational novelties',
    strongAliases: [
      'toys and games',
      'toys & games',
      'toys',
      'toy',
      'games',
      'board games',
    ],
    weakAliases: [
      'cards',
      'playing cards',
      'kids toys',
      'puzzles',
      'puzzle',
      'play',
      'novelty toys',
    ],
  },
  {
    name: 'Automotive',
    slug: 'automotive',
    icon: '🚗',
    description: 'Car care essentials, fluids, wipers & automotive supplies',
    strongAliases: [
      'automotive',
      'auto supplies',
      'car care',
      'automotive supplies',
    ],
    weakAliases: [
      'car',
      'motor oil',
      'oil',
      'air fresheners',
      'wiper',
      'wipers',
      'auto accessories',
      'tire shine',
      'coolant',
    ],
  },
  {
    name: 'Other Products',
    slug: 'other-products',
    icon: '📦',
    description: 'General wholesale goods and miscellaneous supplies',
    strongAliases: [
      'other products',
      'other',
      'miscellaneous',
      'general merchandise',
    ],
    weakAliases: [
      'misc',
      'general',
      'sundries',
    ],
  },
]

/**
 * Finds category matches for a normalized query.
 * Distinguishes strong intent (e.g. "beverages" -> Soft Drinks) vs weak associations.
 *
 * @param {string} normalizedQuery
 * @returns {{
 *   strongCategory: Object|null,
 *   matchedCategories: Array<Object>
 * }}
 */
export function matchCategorySynonyms(normalizedQuery) {
  if (!normalizedQuery || normalizedQuery.length < 2) {
    return { strongCategory: null, matchedCategories: [] }
  }

  const q = normalizedQuery.trim().toLowerCase()
  let strongCategory = null
  const matchedCategories = []

  for (const cat of CANONICAL_CATEGORY_METADATA) {
    const catNameLower = cat.name.toLowerCase()
    const catSlugLower = cat.slug.toLowerCase()

    // 1. Exact Category Name / Slug match
    if (catNameLower === q || catSlugLower === q) {
      const match = {
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon,
        description: cat.description,
        isStrongIntent: true,
        matchType: 'exact_name',
      }
      strongCategory = strongCategory || match
      matchedCategories.push(match)
      continue
    }

    // 2. Strong Alias Match (Exact phrase match in strongAliases)
    const strongHit = cat.strongAliases.find((alias) => alias.toLowerCase() === q)
    if (strongHit) {
      const match = {
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon,
        description: cat.description,
        isStrongIntent: true,
        matchType: 'strong_alias',
        matchedTerm: strongHit,
      }
      strongCategory = strongCategory || match
      matchedCategories.push(match)
      continue
    }

    // 3. Category Name starts with or contains query (if query >= 3 chars)
    if (q.length >= 3 && (catNameLower.startsWith(q) || catNameLower.includes(q))) {
      const match = {
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon,
        description: cat.description,
        isStrongIntent: catNameLower.startsWith(q),
        matchType: 'name_substring',
      }
      if (match.isStrongIntent && !strongCategory) {
        strongCategory = match
      }
      matchedCategories.push(match)
      continue
    }

    // 4. Strong Alias prefix/substring match
    const strongPartial = cat.strongAliases.find((alias) => alias.toLowerCase().startsWith(q))
    if (strongPartial && q.length >= 3) {
      const match = {
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon,
        description: cat.description,
        isStrongIntent: false,
        matchType: 'strong_alias_prefix',
        matchedTerm: strongPartial,
      }
      matchedCategories.push(match)
      continue
    }

    // 5. Weak Alias match (relevance boost, not primary category intent)
    const weakHit = cat.weakAliases.find((alias) => alias.toLowerCase() === q)
    if (weakHit) {
      const match = {
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon,
        description: cat.description,
        isStrongIntent: false,
        matchType: 'weak_alias',
        matchedTerm: weakHit,
      }
      matchedCategories.push(match)
    }
  }

  return {
    strongCategory,
    matchedCategories,
  }
}

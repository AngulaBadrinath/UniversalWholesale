import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import {
  normalizeSearchQuery,
  levenshteinDistance,
  fuzzyMatchWord,
  scoreProductMatch,
  searchSuggestions,
  searchProductIds,
  ensureSearchIndex,
  invalidateSearchIndex,
} from '../src/utils/searchEngine.js'
import { matchCategorySynonyms, CANONICAL_CATEGORY_METADATA } from '../src/utils/categorySynonyms.js'

// Realistic catalog fixture for search testing
const MOCK_CATALOG = [
  {
    _id: '64b0f0f0f0f0f0f0f0f00001',
    name: 'Coca-Cola Classic Can 12 fl oz',
    brand: 'Coca-Cola',
    category: {
      _id: '64b0f0f0f0f0f0f0f0f0c001',
      name: 'Soft Drinks',
      slug: 'soft-drinks',
      icon: '🥤',
    },
    sellingPrice: 1.99,
    mrp: 2.49,
    weight: '12 fl oz',
    description: 'Refreshing classic carbonated soft drink beverage',
    images: ['https://example.com/coke.jpg'],
    sku: 'SKU-COKE-001',
    isActive: true,
    isDeleted: false,
  },
  {
    _id: '64b0f0f0f0f0f0f0f0f00002',
    name: 'Pepsi Soda Bottle 2 Liter',
    brand: 'Pepsi',
    category: {
      _id: '64b0f0f0f0f0f0f0f0f0c001',
      name: 'Soft Drinks',
      slug: 'soft-drinks',
      icon: '🥤',
    },
    sellingPrice: 2.49,
    mrp: 2.99,
    weight: '2 L',
    description: 'Bold cold drink refreshment beverage',
    images: ['https://example.com/pepsi.jpg'],
    sku: 'SKU-PEPSI-002',
    isActive: true,
    isDeleted: false,
  },
  {
    _id: '64b0f0f0f0f0f0f0f0f00003',
    name: 'Harpic Toilet Cleaner Power Plus 500ml',
    brand: 'Harpic',
    category: {
      _id: '64b0f0f0f0f0f0f0f0f0c009',
      name: 'Household Essentials',
      slug: 'household-essentials',
      icon: '🧼',
    },
    sellingPrice: 4.99,
    mrp: 5.99,
    weight: '500 ml',
    description: 'Disinfectant toilet cleaner for household cleaning',
    images: ['https://example.com/harpic.jpg'],
    sku: 'SKU-HARPIC-003',
    isActive: true,
    isDeleted: false,
  },
  {
    _id: '64b0f0f0f0f0f0f0f0f00004',
    name: 'Dabur Hajmola Regular Tablets',
    brand: 'Dabur',
    category: {
      _id: '64b0f0f0f0f0f0f0f0f0c006',
      name: 'Pharmacy & Healthcare',
      slug: 'pharmacy-healthcare',
      icon: '💊',
    },
    sellingPrice: 2.99,
    mrp: 3.50,
    weight: '120 tablets',
    description: 'Ayurvedic digestive health tablets',
    images: ['https://example.com/hajmola.jpg'],
    sku: 'SKU-HAJMOLA-004',
    isActive: true,
    isDeleted: false,
  },
  {
    _id: '64b0f0f0f0f0f0f0f0f00005',
    name: 'Dettol Handwash Liquid Soap 250ml',
    brand: 'Dettol',
    category: {
      _id: '64b0f0f0f0f0f0f0f0f0c009',
      name: 'Household Essentials',
      slug: 'household-essentials',
      icon: '🧼',
    },
    sellingPrice: 3.49,
    mrp: 3.99,
    weight: '250 ml',
    description: 'Antibacterial handwash soap for hand hygiene',
    images: ['https://example.com/handwash.jpg'],
    sku: 'SKU-HANDWASH-005',
    isActive: true,
    isDeleted: false,
  },
  {
    _id: '64b0f0f0f0f0f0f0f0f00006',
    name: 'Fresh Butter Croissant 4 Pack',
    brand: 'Bakery Fresh',
    category: {
      _id: '64b0f0f0f0f0f0f0f0f0c003',
      name: 'Candy, Cookies, Cakes & Chips',
      slug: 'candy-cookies-cakes-chips',
      icon: '🍪',
    },
    sellingPrice: 4.49,
    mrp: 5.25,
    weight: '4 count',
    description: 'Flaky baked butter croissants and pastries',
    images: ['https://example.com/croissant.jpg'],
    sku: 'SKU-CROISSANT-006',
    isActive: true,
    isDeleted: false,
  },
  {
    _id: '64b0f0f0f0f0f0f0f0f00007',
    name: 'Tropicana Orange Juice 100% Pure',
    brand: 'Tropicana',
    category: {
      _id: '64b0f0f0f0f0f0f0f0f0c001',
      name: 'Soft Drinks',
      slug: 'soft-drinks',
      icon: '🥤',
    },
    sellingPrice: 3.99,
    mrp: 4.50,
    weight: '52 fl oz',
    description: 'Pure squeezed orange juice beverage',
    images: ['https://example.com/juice.jpg'],
    sku: 'SKU-TROPICANA-007',
    isActive: true,
    isDeleted: false,
  },
]

describe('Phase 4B: Search Master Feature Tests', () => {
  before(async () => {
    // Initialize search engine with test catalog
    await ensureSearchIndex(MOCK_CATALOG)
  })

  describe('1. Query Normalization & Security', () => {
    it('normalizes spaces, casing and punctuation', () => {
      assert.equal(normalizeSearchQuery('  beverages  '), 'beverages')
      assert.equal(normalizeSearchQuery('BEVERAGES'), 'beverages')
      assert.equal(normalizeSearchQuery('Soft   Drinks!'), 'soft drinks')
      assert.equal(normalizeSearchQuery('Croissant (Butter)'), 'croissant butter')
    })

    it('sanitizes dangerous regex metacharacters and control codes', () => {
      const dangerous = '.*+?^${}()|[]\\`~;<>'
      const sanitized = normalizeSearchQuery(dangerous)
      assert.doesNotMatch(sanitized, /[\\^$*+?.()|[\]{}]/)
    })

    it('constrains overly long queries safely', () => {
      const hugeInput = 'a'.repeat(500)
      const sanitized = normalizeSearchQuery(hugeInput)
      assert.equal(sanitized.length, 100)
    })
  })

  describe('2. Mandatory Query Test Matrix', () => {
    it('Query "ha": returns multiple products starting with ha (Harpic, Hajmola, Handwash)', async () => {
      const res = await searchSuggestions('ha', { mockProducts: MOCK_CATALOG })
      assert.equal(res.query, 'ha')
      assert.ok(res.products.length >= 3, 'Expected at least 3 matching products')
      const names = res.products.map((p) => p.name)
      assert.ok(names.some((n) => n.includes('Harpic')), 'Expected Harpic in results')
      assert.ok(names.some((n) => n.includes('Hajmola')), 'Expected Hajmola in results')
      assert.ok(names.some((n) => n.includes('Handwash')), 'Expected Handwash in results')
    })

    it('Query "beverages": identifies Soft Drinks category intent + surfaces beverages', async () => {
      const res = await searchSuggestions('beverages', { mockProducts: MOCK_CATALOG })
      assert.ok(res.categoryIntent, 'Expected strong category intent')
      assert.equal(res.categoryIntent?.name, 'Soft Drinks')
      assert.equal(res.categoryIntent?.slug, 'soft-drinks')
      assert.ok(res.products.length > 0, 'Expected beverage products to be surfaced')
      const categories = res.products.map((p) => p.category?.name)
      assert.ok(categories.includes('Soft Drinks'))
    })

    it('Query "beverage": identifies Soft Drinks category intent', async () => {
      const res = await searchSuggestions('beverage', { mockProducts: MOCK_CATALOG })
      assert.ok(res.categoryIntent)
      assert.equal(res.categoryIntent?.name, 'Soft Drinks')
    })

    it('Query "soft drinks": matches Soft Drinks category + products', async () => {
      const res = await searchSuggestions('soft drinks', { mockProducts: MOCK_CATALOG })
      assert.ok(res.categoryIntent)
      assert.equal(res.categoryIntent?.name, 'Soft Drinks')
      assert.ok(res.products.length >= 2)
    })

    it('Query "cold drinks": identifies Soft Drinks category intent', async () => {
      const res = await searchSuggestions('cold drinks', { mockProducts: MOCK_CATALOG })
      assert.ok(res.categoryIntent)
      assert.equal(res.categoryIntent?.name, 'Soft Drinks')
    })

    it('Query "soda": identifies Soft Drinks category intent', async () => {
      const res = await searchSuggestions('soda', { mockProducts: MOCK_CATALOG })
      assert.ok(res.categoryIntent)
      assert.equal(res.categoryIntent?.name, 'Soft Drinks')
    })

    it('Query "croisant" (typo): matches Croissant', async () => {
      const res = await searchSuggestions('croisant', { mockProducts: MOCK_CATALOG })
      assert.ok(res.products.length > 0, 'Expected fuzzy match for croisant')
      assert.ok(res.products[0].name.includes('Croissant'))
    })

    it('Query "harpicc" (typo): matches Harpic', async () => {
      const res = await searchSuggestions('harpicc', { mockProducts: MOCK_CATALOG })
      assert.ok(res.products.length > 0, 'Expected fuzzy match for harpicc')
      assert.ok(res.products[0].name.includes('Harpic'))
    })

    it('Query "xyzabc123": returns 0 results cleanly without error', async () => {
      const res = await searchSuggestions('xyzabc123', { mockProducts: MOCK_CATALOG })
      assert.equal(res.products.length, 0)
      assert.equal(res.categories.length, 0)
      assert.equal(res.categoryIntent, null)
      assert.equal(res.totalMatches, 0)
    })

    it('Query "" and "h": returns idle empty state for < 2 characters', async () => {
      const emptyRes = await searchSuggestions('', { mockProducts: MOCK_CATALOG })
      assert.equal(emptyRes.products.length, 0)

      const singleCharRes = await searchSuggestions('h', { mockProducts: MOCK_CATALOG })
      assert.equal(singleCharRes.products.length, 0)
    })

    it('Query "  beverages  " and "BEVERAGES": return identical category intent', async () => {
      const res1 = await searchSuggestions('  beverages  ', { mockProducts: MOCK_CATALOG })
      const res2 = await searchSuggestions('BEVERAGES', { mockProducts: MOCK_CATALOG })

      assert.equal(res1.categoryIntent?.name, res2.categoryIntent?.name)
      assert.equal(res1.products.length, res2.products.length)
    })
  })

  describe('3. Fuzzy Safety & False Positive Rejection', () => {
    it('Query "xqbeveragezzz": rejects nonsense query without hallucinating Soft Drinks', async () => {
      const res = await searchSuggestions('xqbeveragezzz', { mockProducts: MOCK_CATALOG })
      assert.equal(res.products.length, 0)
      assert.equal(res.categoryIntent, null)
    })

    it('Query "pepsi": product match dominates over category banner', async () => {
      const res = await searchSuggestions('pepsi', { mockProducts: MOCK_CATALOG })
      assert.ok(res.products.length > 0)
      assert.ok(res.products[0].name.includes('Pepsi'))
      // Weak alias does not force a categoryIntent banner
      assert.equal(res.categoryIntent, null)
    })
  })

  describe('4. Privacy & Data Protection (Zero SKU Leakage)', () => {
    it('suggestion products NEVER expose internal SKU to customer', async () => {
      const res = await searchSuggestions('coke', { mockProducts: MOCK_CATALOG })
      assert.ok(res.products.length > 0)
      for (const prod of res.products) {
        assert.equal(prod.sku, undefined, 'SKU must NOT be present in suggestion item')
      }
    })
  })

  describe('5. Full-Page Search Product IDs Resolution', () => {
    it('searchProductIds resolves ranked product IDs for category synonym "beverages"', async () => {
      const res = await searchProductIds('beverages', { mockProducts: MOCK_CATALOG })
      assert.ok(res.matchedProductIds.length >= 3)
      assert.equal(res.categoryIntent?.name, 'Soft Drinks')
    })

    it('searchProductIds resolves ranked product IDs for typo "croisant"', async () => {
      const res = await searchProductIds('croisant', { mockProducts: MOCK_CATALOG })
      assert.ok(res.matchedProductIds.length >= 1)
    })
  })

  describe('6. Performance & Scaling Simulation (5,000 Products)', () => {
    it('executes 100 queries against 5,000 simulated products with high throughput', async () => {
      // Generate 5,000 synthetic products spanning all 13 canonical categories
      const largeCatalog = []
      const brands = ['Coca-Cola', 'Pepsi', 'Nestle', 'Dabur', 'Dettol', 'Kraft', 'Kelloggs', 'Unilever', 'Procter & Gamble', 'Haldiram']
      const prefixes = ['Organic', 'Premium', 'Classic', 'Instant', 'Fresh', 'Crispy', 'Spicy', 'Sweet', 'Pure', 'Super']
      const suffixes = ['Pack', 'Box', 'Bottle', 'Can', 'Carton', 'Bag', 'Tub', 'Jar', 'Roll', 'Unit']

      for (let i = 1; i <= 5000; i++) {
        const catMeta = CANONICAL_CATEGORY_METADATA[i % CANONICAL_CATEGORY_METADATA.length]
        const brand = brands[i % brands.length]
        const prefix = prefixes[i % prefixes.length]
        const suffix = suffixes[i % suffixes.length]

        largeCatalog.push({
          _id: `507f1f77bcf86cd79943${String(i).padStart(4, '0')}`,
          name: `${prefix} ${brand} Product Item #${i} ${suffix}`,
          brand,
          category: {
            _id: `64b0f0f0f0f0f0f0f0f0c0${String(i % 13).padStart(2, '0')}`,
            name: catMeta.name,
            slug: catMeta.slug,
            icon: catMeta.icon,
          },
          sellingPrice: Number((Math.random() * 50 + 0.99).toFixed(2)),
          mrp: Number((Math.random() * 60 + 1.99).toFixed(2)),
          weight: `${(i % 10) + 1} count`,
          description: `High quality wholesale ${catMeta.name} product for retail businesses`,
          images: ['https://example.com/product.jpg'],
          sku: `SKU-SIM-${i}`,
          isActive: true,
          isDeleted: false,
        })
      }

      // Benchmark index build
      const buildStart = performance.now()
      await ensureSearchIndex(largeCatalog)
      const buildDuration = performance.now() - buildStart

      // Benchmark 100 search queries
      const testQueries = [
        'coca', 'pepsi', 'organic', 'harpic', 'croissant', 'beverages',
        'soft drinks', 'cleaning', 'instant', 'premium', 'fresh', 'candy',
        'cookies', 'restaurant', 'supplies', 'electronics', 'pharmacy',
        'healthcare', 'tobacco', 'beauty', 'household', 'automotive',
        'super', 'bottle', 'pure', 'snack', 'dettol', 'dabur', 'kraft',
      ]

      const queryDurations = []
      for (let i = 0; i < 100; i++) {
        const query = testQueries[i % testQueries.length]
        const start = performance.now()
        const result = await searchSuggestions(query, { mockProducts: largeCatalog })
        const duration = performance.now() - start
        queryDurations.push(duration)
        assert.ok(result.query === query)
      }

      const totalTime = queryDurations.reduce((a, b) => a + b, 0)
      const avgTime = totalTime / queryDurations.length
      const maxTime = Math.max(...queryDurations)

      console.log(`\n  [5,000 Products Scaling Benchmark]`)
      console.log(`  - Index Construction Time: ${buildDuration.toFixed(2)} ms`)
      console.log(`  - Total 100 Queries Time: ${totalTime.toFixed(2)} ms`)
      console.log(`  - Average Query Time: ${avgTime.toFixed(2)} ms`)
      console.log(`  - Max Query Time: ${maxTime.toFixed(2)} ms\n`)

      assert.ok(avgTime < 50, `Average search time (${avgTime.toFixed(2)}ms) must be under 50ms`)
    })
  })
})

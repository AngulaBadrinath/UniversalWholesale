import path from 'path'
import { fileURLToPath } from 'url'
import mongoose from 'mongoose'
import dotenv from 'dotenv'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.join(__dirname, '../.env') })

const CANONICAL_CATEGORIES = [
  { name: 'Soft Drinks', slug: 'soft-drinks', order: 1, icon: '🥤' },
  { name: 'Produce, Meat & Dairy', slug: 'produce-meat-dairy', order: 2, icon: '🥩' },
  { name: 'Candy, Cookies, Cakes & Chips', slug: 'candy-cookies-cakes-chips', order: 3, icon: '🍪' },
  { name: 'Restaurant & Single-Use Supplies', slug: 'restaurant-single-use-supplies', order: 4, icon: '🥡' },
  { name: 'Electronics', slug: 'electronics', order: 5, icon: '⚡' },
  { name: 'Pharmacy & Healthcare', slug: 'pharmacy-healthcare', order: 6, icon: '💊' },
  { name: 'Tobacco, Rolling Papers & Accessories', slug: 'tobacco-rolling-papers-accessories', order: 7, icon: '🚬' },
  { name: 'Fashion & Beauty', slug: 'fashion-beauty', order: 8, icon: '💄' },
  { name: 'Household Essentials', slug: 'household-essentials', order: 9, icon: '🧼' },
  { name: 'Special Items', slug: 'special-items', order: 10, icon: '✨' },
  { name: 'Toys & Games', slug: 'toys-games', order: 11, icon: '🎲' },
  { name: 'Automotive', slug: 'automotive', order: 12, icon: '🚗' },
  { name: 'Other Products', slug: 'other-products', order: 13, icon: '📦' },
]

const categorySchema = new mongoose.Schema({
  name: String,
  slug: String,
  description: String,
  image: String,
  icon: String,
  iconUrl: String,
  tone: String,
  isActive: Boolean,
  order: Number,
  sortOrder: Number,
  isGlobal: Boolean,
})

const productSchema = new mongoose.Schema({
  name: String,
  slug: String,
  description: String,
  brand: String,
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  weight: String,
  mrp: Number,
  sellingPrice: Number,
  discount: Number,
  stock: Number,
  sku: String,
  images: [String],
  tags: [String],
  isActive: Boolean,
  isDeleted: Boolean,
})

const Category = mongoose.model('Category', categorySchema)
const Product = mongoose.model('Product', productSchema)

function classifyProduct(product, oldCategoryName = '') {
  const name = product.name || ''
  const brand = product.brand || ''
  const desc = product.description || ''
  const cat = oldCategoryName || ''
  const fullText = `${name} ${brand} ${desc} ${cat}`.toLowerCase()

  // 1. Soft Drinks
  if (
    (/cold drink|juice|beverage|tea & coffee|\b(cola|pepsi|sprite|fanta|7up|mountain dew|dr pepper|red bull|monster|gatorade|tropicana|soda|lemonade|iced tea|coffee|espresso|latte|bottled water|energy drink|juice)\b/i.test(fullText) ||
     /tea|coffee/i.test(cat)) &&
    !/choco|biscuit|cookie|cake|wipes|cleaner|detergent|dark fantasy/i.test(name)
  ) {
    return {
      slug: 'soft-drinks',
      name: 'Soft Drinks',
      reason: `Beverage/liquid refreshments match: "${product.name}" / "${oldCategoryName}"`,
      confidence: 'HIGH',
    }
  }

  // 2. Produce, Meat & Dairy
  if (
    /fruit|vegetable|produce|dairy|meat|poultry|\b(apple|apples|banana|bananas|orange|oranges|mango|mangoes|potato|potatoes|tomato|tomatoes|onion|onions|garlic|ginger|milk|butter|cheese|yogurt|paneer|egg|eggs|chicken|mutton|beef|pork|cream|curd|grapes|pomegranate|papaya|watermelon|capsicum|cauliflower|cabbage|spinach|carrot|cucumber|brinjal|ghee|ice cream|amul)\b/i.test(fullText)
  ) {
    return {
      slug: 'produce-meat-dairy',
      name: 'Produce, Meat & Dairy',
      reason: `Fresh produce, meat, or dairy match: "${product.name}" / "${oldCategoryName}"`,
      confidence: 'HIGH',
    }
  }

  // 3. Candy, Cookies, Cakes & Chips
  if (
    /snack|munchie|bakery|biscuit|cookie|confectionery|frozen|\b(chip|chips|lays|doritos|pringles|oreo|oreos|cake|cakes|pastry|muffin|chocolate|chocolates|candy|candies|gummy|cheetos|popcorn|cracker|crackers|kitkat|snickers|m&m|cadbury|rusk|toast|bun|bread|croissant|french fries|aloo tikki|nugget|nuggets|spring roll|kurkure|bhujia|parle|britannia|munch|dark fantasy|dairy milk|5 star|perk|namkeen)\b/i.test(fullText)
  ) {
    return {
      slug: 'candy-cookies-cakes-chips',
      name: 'Candy, Cookies, Cakes & Chips',
      reason: `Snack, bakery, or confectionery match: "${product.name}" / "${oldCategoryName}"`,
      confidence: 'HIGH',
    }
  }

  // 4. Restaurant & Single-Use Supplies
  if (
    /restaurant|single-use|disposable|\b(paper plate|plastic cup|napkin|napkins|straw|straws|cutlery|fork|forks|spoon|spoons|takeout|container|containers|aluminum foil|plastic wrap|trash bag|trash bags|garbage bag|deli paper|styrofoam)\b/i.test(fullText)
  ) {
    return {
      slug: 'restaurant-single-use-supplies',
      name: 'Restaurant & Single-Use Supplies',
      reason: `Disposables or restaurant supplies match: "${product.name}"`,
      confidence: 'HIGH',
    }
  }

  // 5. Electronics
  if (
    /electronic|\b(cable|cables|charger|chargers|battery|batteries|earphone|earphones|headphone|headphones|usb|lightning|adapter|adapters|power bank|duracell|energizer)\b/i.test(fullText)
  ) {
    return {
      slug: 'electronics',
      name: 'Electronics',
      reason: `Electronic accessory match: "${product.name}"`,
      confidence: 'HIGH',
    }
  }

  // 6. Pharmacy & Healthcare
  if (
    /pharmacy|healthcare|medicine|\b(tylenol|advil|aspirin|antacid|band-aid|first aid|hand sanitizer|cough|cold & flu|vitamin|vitamins|toothpaste|colgate|toothbrush|pain relief|dettol antiseptic|bandage)\b/i.test(fullText)
  ) {
    return {
      slug: 'pharmacy-healthcare',
      name: 'Pharmacy & Healthcare',
      reason: `Healthcare, pharmacy, or OTC medication match: "${product.name}"`,
      confidence: 'HIGH',
    }
  }

  // 7. Tobacco, Rolling Papers & Accessories
  if (
    /tobacco|smoking|\b(cigarette|cigarettes|cigar|cigars|rolling paper|rolling papers|raw|zig-zag|lighter|lighters|bic|clipper|ashtray|vape|hookah|wrap|wraps)\b/i.test(fullText)
  ) {
    return {
      slug: 'tobacco-rolling-papers-accessories',
      name: 'Tobacco, Rolling Papers & Accessories',
      reason: `Tobacco or smoking accessory match: "${product.name}"`,
      confidence: 'HIGH',
    }
  }

  // 8. Fashion & Beauty
  if (
    /beauty|fashion|cosmetic|personal care|\b(lip balm|chapstick|lotion|shampoo|conditioner|soap|soaps|body wash|perfume|deodorant|sunglasses|hat|cap|face wash|fair & lovely|ponds|vaseline|nivea|dove|lifebuoy|gillette|razor)\b/i.test(fullText) &&
    !/toothpaste|toothbrush/i.test(name)
  ) {
    return {
      slug: 'fashion-beauty',
      name: 'Fashion & Beauty',
      reason: `Beauty, cosmetic, or personal grooming match: "${product.name}"`,
      confidence: 'HIGH',
    }
  }

  // 9. Household Essentials
  if (
    /cleaning|household|home care|\b(detergent|surf excel|ariel|tide|dishwash|vim|pril|harpic|toilet cleaner|lizol|floor cleaner|colin|glass cleaner|odonil|hit spray|all out|good knight|sponge|scrub|bleach|clorox|wipes|paper towel|toilet paper)\b/i.test(fullText)
  ) {
    return {
      slug: 'household-essentials',
      name: 'Household Essentials',
      reason: `Household cleaning, pest control, or paper essentials match: "${product.name}"`,
      confidence: 'HIGH',
    }
  }

  // 10. Special Items
  if (
    /special|seasonal|gift|\b(gift set|holiday bundle|special bundle)\b/i.test(fullText)
  ) {
    return {
      slug: 'special-items',
      name: 'Special Items',
      reason: `Special or seasonal match: "${product.name}"`,
      confidence: 'MEDIUM',
    }
  }

  // 11. Toys & Games
  if (
    /toys|games|\b(playing card|playing cards|bicycle card|uno|dice|puzzle|board game|hot wheels|toy)\b/i.test(fullText)
  ) {
    return {
      slug: 'toys-games',
      name: 'Toys & Games',
      reason: `Toy, card, or game match: "${product.name}"`,
      confidence: 'HIGH',
    }
  }

  // 12. Automotive
  if (
    /automotive|\b(motor oil|little trees|wiper|wiper fluid|wd-40|brake fluid|car wash|armor all|rain-x|antifreeze)\b/i.test(fullText)
  ) {
    return {
      slug: 'automotive',
      name: 'Automotive',
      reason: `Automotive match: "${product.name}"`,
      confidence: 'HIGH',
    }
  }

  // Default: Other Products
  return {
    slug: 'other-products',
    name: 'Other Products',
    reason: `No specific canonical match — safely assigned to Other Products`,
    confidence: 'LOW',
  }
}

async function runDryRun() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb+srv://UniversalWholesale:UniversalWholesale2026@cluster0.n61vgsv.mongodb.net/universalwholesale?retryWrites=true&w=majority&appName=Cluster0'
  console.log('Connecting to MongoDB (READ-ONLY INSPECTION)...')
  await mongoose.connect(mongoUri)
  console.log('Connected to MongoDB successfully.\n')

  const existingCategories = await Category.find().lean()
  const allProducts = await Product.find().populate('category').lean()

  console.log('============================================================')
  console.log('UNIVERSAL WHOLESALE — CATEGORY MIGRATION DRY RUN')
  console.log('============================================================\n')
  console.log('CRITICAL SAFETY NOTICE:')
  console.log('NO DATABASE WRITES WERE PERFORMED DURING DRY RUN.\n')

  console.log(`Total Existing Categories in DB: ${existingCategories.length}`)
  console.log(`Total Existing Products in DB: ${allProducts.length}\n`)

  console.log('--- EXISTING CATEGORIES ---')
  existingCategories.forEach((c, idx) => {
    console.log(`${idx + 1}. [${c.slug}] "${c.name}" (Active: ${c.isActive !== false}, Order: ${c.order ?? c.sortOrder ?? 0}, ID: ${c._id})`)
  })

  const categoryStats = {}
  CANONICAL_CATEGORIES.forEach(c => {
    categoryStats[c.slug] = {
      name: c.name,
      slug: c.slug,
      order: c.order,
      icon: c.icon,
      existingCount: 0,
      reassignedProducts: [],
    }
  })

  const orphanProducts = []
  const ambiguousProducts = []
  const productMappings = []

  for (const product of allProducts) {
    const oldCatName = product.category?.name || 'UNKNOWN / ORPHAN'
    const oldCatSlug = product.category?.slug || 'unknown'
    const oldCatId = product.category?._id ? String(product.category._id) : 'NONE'

    if (!product.category) {
      orphanProducts.push(product)
    }

    const classification = classifyProduct(product, oldCatName)
    const targetSlug = classification.slug

    if (categoryStats[targetSlug]) {
      categoryStats[targetSlug].reassignedProducts.push({
        productId: String(product._id),
        name: product.name,
        brand: product.brand,
        sku: product.sku,
        oldCategory: oldCatName,
        newCategory: classification.name,
        newSlug: targetSlug,
        confidence: classification.confidence,
        reason: classification.reason,
      })
    }

    if (classification.confidence === 'LOW' || targetSlug === 'other-products') {
      ambiguousProducts.push({
        productId: String(product._id),
        name: product.name,
        brand: product.brand,
        sku: product.sku,
        oldCategory: oldCatName,
        reason: classification.reason,
      })
    }

    productMappings.push({
      productId: String(product._id),
      sku: product.sku,
      name: product.name,
      oldCategoryId: oldCatId,
      oldCategoryName: oldCatName,
      oldCategorySlug: oldCatSlug,
      newCategoryName: classification.name,
      newCategorySlug: targetSlug,
      confidence: classification.confidence,
      reason: classification.reason,
    })
  }

  console.log('\n--- PROPOSED CANONICAL TAXONOMY BREAKDOWN ---')
  CANONICAL_CATEGORIES.forEach(c => {
    const stat = categoryStats[c.slug]
    console.log(`\n${stat.order}. ${stat.icon} ${stat.name} (slug: \`${stat.slug}\`)`)
    console.log(`   Reassigned Products Count: ${stat.reassignedProducts.length}`)
    if (stat.reassignedProducts.length > 0) {
      stat.reassignedProducts.slice(0, 5).forEach(p => {
        console.log(`     - [${p.sku}] ${p.name} (from: "${p.oldCategory}") [${p.confidence}]`)
      })
      if (stat.reassignedProducts.length > 5) {
        console.log(`     ... and ${stat.reassignedProducts.length - 5} more`)
      }
    }
  })

  console.log('\n--- ORPHAN PRODUCTS ---')
  console.log(`Count: ${orphanProducts.length}`)
  orphanProducts.forEach(p => console.log(`  - [${p.sku}] ${p.name}`))

  console.log('\n--- AMBIGUOUS PRODUCTS / ASSIGNED TO OTHER PRODUCTS ---')
  console.log(`Count: ${ambiguousProducts.length}`)
  ambiguousProducts.forEach(p => console.log(`  - [${p.sku}] ${p.name} (Old: "${p.oldCategory}") -> Reason: ${p.reason}`))

  console.log('\n============================================================')
  console.log('DRY RUN SUMMARY')
  console.log('============================================================')
  console.log(`Total Products: ${allProducts.length}`)
  console.log(`Canonical Categories Target: 13`)
  console.log(`Orphan Category References: ${orphanProducts.length}`)
  console.log(`Ambiguous / Other Products: ${ambiguousProducts.length}`)
  console.log('NO DATABASE WRITES WERE PERFORMED DURING DRY RUN.')
  console.log('============================================================\n')

  await mongoose.disconnect()
}

runDryRun().catch(err => {
  console.error('Dry run error:', err)
  process.exit(1)
})

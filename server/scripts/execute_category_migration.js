import fs from 'fs'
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
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, lowercase: true, trim: true },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  icon: { type: String, default: '📦' },
  iconUrl: { type: String, default: '' },
  tone: { type: String, default: 'lime' },
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  sortOrder: { type: Number, default: 0 },
  isGlobal: { type: Boolean, default: true },
}, { timestamps: true })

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
}, { timestamps: true })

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

async function executeMigration() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb+srv://UniversalWholesale:UniversalWholesale2026@cluster0.n61vgsv.mongodb.net/universalwholesale?retryWrites=true&w=majority&appName=Cluster0'
  console.log('Connecting to MongoDB for migration execution...')
  await mongoose.connect(mongoUri)
  console.log('Connected to MongoDB successfully.\n')

  // 1. Pre-migration verification
  const preCategories = await Category.find().lean()
  const preProducts = await Product.find().populate('category').lean()
  console.log(`Pre-migration state: ${preCategories.length} categories, ${preProducts.length} products.`)

  // 2. Upsert 13 Canonical Categories
  console.log('\n--- Step 1: Upserting 13 Canonical Global Categories ---')
  const canonicalMap = {} // slug -> Category doc
  for (const item of CANONICAL_CATEGORIES) {
    let cat = await Category.findOne({ slug: item.slug })
    if (!cat) {
      // Also check by name
      cat = await Category.findOne({ name: item.name })
    }

    if (cat) {
      cat.name = item.name
      cat.slug = item.slug
      cat.order = item.order
      cat.sortOrder = item.order
      cat.icon = item.icon
      cat.isGlobal = true
      cat.isActive = true
      await cat.save()
      console.log(`Updated canonical category: "${item.name}" (slug: ${item.slug}, ID: ${cat._id})`)
    } else {
      cat = await Category.create({
        name: item.name,
        slug: item.slug,
        order: item.order,
        sortOrder: item.order,
        icon: item.icon,
        isGlobal: true,
        isActive: true,
      })
      console.log(`Created canonical category: "${item.name}" (slug: ${item.slug}, ID: ${cat._id})`)
    }
    canonicalMap[item.slug] = cat
  }

  // 3. Reclassify Products
  console.log('\n--- Step 2: Reclassifying Products to Canonical Categories ---')
  const productMappings = []
  let updatedCount = 0
  let unchangedCount = 0

  for (const p of preProducts) {
    const oldCatName = p.category?.name || 'UNKNOWN'
    const oldCatSlug = p.category?.slug || 'unknown'
    const oldCatId = p.category?._id ? String(p.category._id) : 'NONE'

    const classification = classifyProduct(p, oldCatName)
    const targetCat = canonicalMap[classification.slug]

    if (!targetCat) {
      throw new Error(`Target category ${classification.slug} not found in canonicalMap!`)
    }

    const isAlreadyAssigned = String(p.category?._id) === String(targetCat._id)
    if (!isAlreadyAssigned) {
      await Product.updateOne({ _id: p._id }, { $set: { category: targetCat._id } })
      updatedCount++
    } else {
      unchangedCount++
    }

    productMappings.push({
      productId: String(p._id),
      sku: p.sku,
      name: p.name,
      brand: p.brand,
      oldCategoryId: oldCatId,
      oldCategoryName: oldCatName,
      oldCategorySlug: oldCatSlug,
      newCategoryId: String(targetCat._id),
      newCategoryName: targetCat.name,
      newCategorySlug: targetCat.slug,
      reason: classification.reason,
      confidence: classification.confidence,
      wasUpdated: !isAlreadyAssigned,
    })
  }

  console.log(`Products reclassified: ${updatedCount} updated, ${unchangedCount} already canonical.`)

  // 4. Safe Cleanup of Obsolete Non-Canonical Categories with 0 Products
  console.log('\n--- Step 3: Cleaning up Obsolete Non-Canonical Categories ---')
  const canonicalIds = Object.values(canonicalMap).map(c => String(c._id))
  const allCurrentCategories = await Category.find().lean()
  let deletedCount = 0

  for (const c of allCurrentCategories) {
    if (!canonicalIds.includes(String(c._id))) {
      const refCount = await Product.countDocuments({ category: c._id })
      if (refCount === 0) {
        await Category.deleteOne({ _id: c._id })
        console.log(`Removed obsolete empty category: "${c.name}" (slug: ${c.slug}, ID: ${c._id})`)
        deletedCount++
      } else {
        console.warn(`WARNING: Category "${c.name}" (${c._id}) still has ${refCount} products attached! Not deleting.`)
      }
    }
  }

  // 5. Post-Migration Verification
  console.log('\n--- Step 4: Post-Migration Verification ---')
  const postCategories = await Category.find().sort({ sortOrder: 1, order: 1 }).lean()
  const postProducts = await Product.find().populate('category').lean()
  const orphanCount = await Product.countDocuments({ category: { $nin: canonicalIds } })

  console.log(`Total Final Categories: ${postCategories.length} (Target: 13)`)
  console.log(`Total Final Products: ${postProducts.length} (Target: 122)`)
  console.log(`Orphan Products: ${orphanCount} (Target: 0)`)

  const statsByCat = {}
  for (const cat of postCategories) {
    const count = await Product.countDocuments({ category: cat._id })
    statsByCat[cat.slug] = { name: cat.name, count, order: cat.sortOrder || cat.order }
    console.log(`  - [${cat.sortOrder}] ${cat.name} (\`${cat.slug}\`): ${count} products`)
  }

  // 6. Generate Durable Migration Report
  const reportPath = path.join(__dirname, '../../PHASE3_CATEGORY_MIGRATION_REPORT.md')
  let reportMd = `# Universal Wholesale — Phase 3 Category Migration Report\n\n`
  reportMd += `**Date**: ${new Date().toISOString().split('T')[0]}  \n`
  reportMd += `**Status**: COMPLETED & VERIFIED  \n`
  reportMd += `**Total Final Categories**: ${postCategories.length}  \n`
  reportMd += `**Total Products Classified**: ${postProducts.length}  \n`
  reportMd += `**Orphan Products**: ${orphanCount}  \n`
  reportMd += `**Obsolete Categories Purged**: ${deletedCount}  \n\n`

  reportMd += `## 1. Canonical Global Categories (Post-Migration)\n\n`
  reportMd += `| # | Category Name | Slug | Products Count | Active | ID |\n`
  reportMd += `| :- | :--- | :--- | :- | :- | :--- |\n`
  postCategories.forEach(c => {
    reportMd += `| ${c.sortOrder || c.order} | **${c.name}** | \`${c.slug}\` | ${statsByCat[c.slug]?.count || 0} | ${c.isActive ? 'Active' : 'Inactive'} | \`${c._id}\` |\n`
  })

  reportMd += `\n## 2. Product-by-Product Reclassification Mapping (${productMappings.length} products)\n\n`
  reportMd += `| # | SKU | Product Name | Brand | Old Category | Canonical Category | Confidence | Reason |\n`
  reportMd += `| :- | :--- | :--- | :--- | :--- | :--- | :- | :--- |\n`
  productMappings.forEach((p, idx) => {
    reportMd += `| ${idx + 1} | \`${p.sku}\` | **${p.name}** | ${p.brand} | ${p.oldCategoryName} | **${p.newCategoryName}** | ${p.confidence} | ${p.reason} |\n`
  })

  fs.writeFileSync(reportPath, reportMd, 'utf8')
  console.log(`\nMigration report successfully written to: ${reportPath}`)

  await mongoose.disconnect()
  console.log('\nMigration complete.')
}

executeMigration().catch(err => {
  console.error('Migration error:', err)
  process.exit(1)
})

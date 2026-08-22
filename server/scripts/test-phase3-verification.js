import mongoose from 'mongoose'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.join(__dirname, '../.env') })

const CANONICAL_SLUGS = [
  'soft-drinks',
  'produce-meat-dairy',
  'candy-cookies-cakes-chips',
  'restaurant-single-use-supplies',
  'electronics',
  'pharmacy-healthcare',
  'tobacco-rolling-papers-accessories',
  'fashion-beauty',
  'household-essentials',
  'special-items',
  'toys-games',
  'automotive',
  'other-products',
]

const categorySchema = new mongoose.Schema({
  name: String,
  slug: String,
  isActive: Boolean,
  order: Number,
  sortOrder: Number,
  isGlobal: Boolean,
  iconUrl: String,
  icon: String,
})

const productSchema = new mongoose.Schema({
  name: String,
  sku: String,
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
})

const Category = mongoose.model('Category', categorySchema)
const Product = mongoose.model('Product', productSchema)

async function runVerification() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb+srv://UniversalWholesale:UniversalWholesale2026@cluster0.n61vgsv.mongodb.net/universalwholesale?retryWrites=true&w=majority&appName=Cluster0'
  await mongoose.connect(mongoUri)
  console.log('Connected to MongoDB.\n')

  let passed = 0
  let failed = 0

  function assert(condition, desc) {
    if (condition) {
      console.log(`  ✓ PASS: ${desc}`)
      passed++
    } else {
      console.error(`  ✗ FAIL: ${desc}`)
      failed++
    }
  }

  console.log('--- TEST SUITE 1: CANONICAL TAXONOMY INTEGRITY ---')
  const categories = await Category.find().sort({ sortOrder: 1, order: 1 }).lean()
  assert(categories.length === 13, `Exactly 13 categories exist in MongoDB (Found: ${categories.length})`)

  const slugs = categories.map(c => c.slug)
  const uniqueSlugs = new Set(slugs)
  assert(uniqueSlugs.size === 13, `All 13 category slugs are unique (Found: ${uniqueSlugs.size})`)

  let allSlugsMatch = true
  CANONICAL_SLUGS.forEach(slug => {
    if (!slugs.includes(slug)) {
      console.error(`    Missing canonical slug: ${slug}`)
      allSlugsMatch = false
    }
  })
  assert(allSlugsMatch, `All 13 canonical slugs exist exactly in database`)

  let ordersCorrect = true
  categories.forEach((c, idx) => {
    const expectedOrder = idx + 1
    const actualOrder = c.sortOrder || c.order
    if (actualOrder !== expectedOrder) {
      console.error(`    Category ${c.slug} has order ${actualOrder}, expected ${expectedOrder}`)
      ordersCorrect = false
    }
  })
  assert(ordersCorrect, `Categories sortOrder strictly sequential 1 through 13`)

  console.log('\n--- TEST SUITE 2: PRODUCT ASSIGNMENT INTEGRITY ---')
  const totalProducts = await Product.countDocuments()
  assert(totalProducts === 122, `Total products in database is 122 (Found: ${totalProducts})`)

  const canonicalCategoryIds = categories.map(c => c._id)
  const orphanCount = await Product.countDocuments({ category: { $nin: canonicalCategoryIds } })
  assert(orphanCount === 0, `Zero orphan products referencing non-canonical categories (Found: ${orphanCount})`)

  const productsWithNullCat = await Product.countDocuments({ category: null })
  assert(productsWithNullCat === 0, `Zero products with null category reference`)

  console.log('\n--- TEST SUITE 3: CATEGORY REACTIVATION INTEGRITY ---')
  const testCat = await Category.findOne({ slug: 'automotive' })
  assert(testCat !== null, `Target category 'automotive' found for reactivation test`)

  // Step A: Deactivate
  await Category.updateOne({ _id: testCat._id }, { $set: { isActive: false } })
  const activeCountAfterDeactivate = await Category.countDocuments({ isActive: true })
  assert(activeCountAfterDeactivate === 12, `Customer active categories count is 12 after deactivation (Found: ${activeCountAfterDeactivate})`)

  const allCountAfterDeactivate = await Category.countDocuments()
  assert(allCountAfterDeactivate === 13, `Admin total categories count remains 13 (Found: ${allCountAfterDeactivate})`)

  // Step B: Reactivate
  await Category.updateOne({ _id: testCat._id }, { $set: { isActive: true } })
  const activeCountAfterReactivate = await Category.countDocuments({ isActive: true })
  assert(activeCountAfterReactivate === 13, `Customer active categories count restored to 13 after reactivation (Found: ${activeCountAfterReactivate})`)

  console.log('\n========================================')
  console.log(`VERIFICATION SUMMARY: ${passed} PASSED, ${failed} FAILED`)
  console.log('========================================\n')

  await mongoose.disconnect()
  if (failed > 0) process.exit(1)
}

runVerification().catch(err => {
  console.error('Verification error:', err)
  process.exit(1)
})

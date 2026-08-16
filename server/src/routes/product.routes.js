import { Router } from 'express'
import { getProducts, getProductBySlug, getProductById, getRelatedProducts, getFeaturedProducts, getProductSuggestions } from '../controllers/product.controller.js'
import { validateQuery } from '../middleware/validate.js'
import { productQuerySchema } from '../validators/product.validator.js'

const router = Router()

router.get('/', validateQuery(productQuerySchema), getProducts)
router.get('/featured', getFeaturedProducts)
router.get('/suggestions', getProductSuggestions)
router.get('/slug/:slug', getProductBySlug)
router.get('/:id/related', getRelatedProducts)
router.get('/:id', getProductById)

export const productRoutes = router
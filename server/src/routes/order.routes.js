import { Router } from 'express'
import { createOrder, getMyOrders, getOrderById, cancelOrder, trackOrder } from '../controllers/order.controller.js'
import { validate } from '../middleware/validate.js'
import { createOrderSchema, cancelOrderSchema } from '../validators/order.validator.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.use(protect)

router.post('/', validate(createOrderSchema), createOrder)
router.get('/', getMyOrders)
router.get('/:id', getOrderById)
router.get('/:id/track', trackOrder)
router.post('/:id/cancel', validate(cancelOrderSchema), cancelOrder)

export const orderRoutes = router
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import mongoose from 'mongoose'
import { config } from './config/env.js'
import { BRAND } from './config/brand.js'
import { apiLimiter, authLimiter, adminLimiter } from './middleware/rateLimiter.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'
import { authRoutes } from './routes/auth.routes.js'
import { categoryRoutes } from './routes/category.routes.js'
import { productRoutes } from './routes/product.routes.js'
import { orderRoutes } from './routes/order.routes.js'
import { adminRoutes } from './routes/admin.routes.js'
import { userRoutes } from './routes/user.routes.js'
import { contactRoutes } from './routes/contact.routes.js'
import { settingsRoutes } from './routes/setting.routes.js'

const app = express()
app.set('trust proxy', 1)

const defaultOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://127.0.0.1:5173',
  'https://universal-wholesale-mu.vercel.app',
]

const envOrigins = config.clientUrl
  ? config.clientUrl.split(',').map((o) => o.trim()).filter(Boolean)
  : []

const allowedOrigins = Array.from(new Set([...defaultOrigins, ...envOrigins]))

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true)
      } else {
        callback(new Error(`CORS policy: Origin ${origin} not allowed`))
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  }),
)
app.use(helmet())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(cookieParser())
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'))
}

// Render & Cloud Platform Health Checks
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    application: BRAND.apiName,
    version: '1.0.0',
    environment: config.nodeEnv || process.env.NODE_ENV || 'production',
    status: 'Running',
  })
})

app.get('/health', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1
  res.status(200).json({
    success: true,
    status: 'healthy',
    database: isConnected ? 'connected' : 'disconnected',
  })
})

app.get('/api/health', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1
  res.status(200).json({
    success: true,
    status: 'healthy',
    database: isConnected ? 'connected' : 'disconnected',
  })
})

if (config.nodeEnv === 'production') {
  app.use('/api', apiLimiter)
  app.use('/api/admin', adminLimiter)
}
app.use('/api/auth', authRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/users', userRoutes)
app.use('/api/contact', contactRoutes)
app.use('/api/settings', settingsRoutes)

app.use(notFound)
app.use(errorHandler)

export default app

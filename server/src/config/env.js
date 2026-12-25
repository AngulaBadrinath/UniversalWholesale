import crypto from 'crypto'
import dotenv from 'dotenv'

dotenv.config()

const required = ['MONGODB_URI']
const missing = required.filter((key) => !process.env[key])
if (missing.length) {
  console.error('Missing required environment variables:', missing.join(', '))
  process.exit(1)
}

if (!process.env.JWT_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    console.error('Missing required environment variable: JWT_SECRET')
    process.exit(1)
  }
  const generated = crypto.randomBytes(64).toString('hex')
  console.warn('JWT_SECRET not set - auto-generated a secure secret.')
  console.warn('Add this to your .env file:\nJWT_SECRET=' + generated + '\n')
  process.env.JWT_SECRET = generated
}

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  notificationDeliveryMode:
    process.env.NOTIFICATION_DELIVERY_MODE ||
    (process.env.NODE_ENV === 'production' ? 'production' : 'development'),
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
  resend: {
    apiKey: process.env.RESEND_API_KEY,
    from: process.env.EMAIL_FROM || 'Superstar Distributors <noreply@universalwholesale.com>',
  },
  whatsapp: {
    provider: process.env.WHATSAPP_PROVIDER || 'cloud',
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN,
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
    businessAccountId: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID,
    ultramsg: {
      instanceId: process.env.ULTRAMSG_INSTANCE_ID,
      token: process.env.ULTRAMSG_TOKEN,
      baseUrl: process.env.ULTRAMSG_BASE_URL,
    },
  },
  // Fixed recipients for admin-facing notifications (new registrations, etc.).
  notification: {
    adminEmail:
      process.env.NOTIFICATION_ADMIN_EMAIL || 'universalwholesale2026@gmail.com',
    adminPhone: process.env.NOTIFICATION_ADMIN_PHONE || '+917396699324',
  },
}

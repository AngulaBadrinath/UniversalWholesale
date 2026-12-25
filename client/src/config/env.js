import { z } from 'zod'
import { BRAND } from './brand.js'

const environmentSchema = z.object({
  VITE_API_URL: z.string().optional(),
  VITE_API_BASE_URL: z.string().optional(),
  VITE_APP_NAME: z.string().default(BRAND.name),

  VITE_FIREBASE_API_KEY: z.string().min(1),
  VITE_FIREBASE_AUTH_DOMAIN: z.string().min(1),
  VITE_FIREBASE_PROJECT_ID: z.string().min(1),
  VITE_FIREBASE_STORAGE_BUCKET: z.string().min(1),
  VITE_FIREBASE_MESSAGING_SENDER_ID: z.string().min(1),
  VITE_FIREBASE_APP_ID: z.string().min(1),
})

const parsed = environmentSchema.parse(import.meta.env)

let resolvedApiUrl = parsed.VITE_API_URL || parsed.VITE_API_BASE_URL

if (!resolvedApiUrl) {
  if (import.meta.env.PROD) {
    throw new Error(
      '[PRODUCTION ERROR] Missing VITE_API_URL environment variable. Production builds must explicitly configure VITE_API_URL in Vercel.',
    )
  }
  resolvedApiUrl = 'http://localhost:5000/api'
}

resolvedApiUrl = resolvedApiUrl.replace(/\/$/, '')

export const env = Object.freeze({
  apiBaseUrl: resolvedApiUrl,
  appName: parsed.VITE_APP_NAME,
  firebase: {
    apiKey: parsed.VITE_FIREBASE_API_KEY,
    authDomain: parsed.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: parsed.VITE_FIREBASE_PROJECT_ID,
    storageBucket: parsed.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: parsed.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: parsed.VITE_FIREBASE_APP_ID,
  },
})

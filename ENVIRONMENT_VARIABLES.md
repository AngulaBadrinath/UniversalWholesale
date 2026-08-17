# Environment Variables Reference Table

This document provides a comprehensive, production-grade reference table for all environment variables used across the **Universal Wholesale** application ecosystem.

> [!WARNING]
> Never commit actual production passwords, private keys, or API secrets to Git. Always store production environment variables in Vercel or Render dashboard settings.

---

## 🌐 Frontend Environment Variables (`client/.env`)

These variables control client-side behavior and are injected at build time by Vite (`import.meta.env`).

| Variable Name | Required | Local Dev Example | Production Example | Description |
|---|---|---|---|---|
| `VITE_API_URL` | **YES** | `http://localhost:5000/api` | `https://universalwholesale.onrender.com/api` | REST API base URL pointing to server |
| `VITE_APP_NAME` | No | `Universal Wholesale` | `Universal Wholesale` | Application display title in UI copy |
| `VITE_ENABLE_MOCKS` | No | `false` | `false` | Mock API fallback toggle |
| `VITE_FIREBASE_API_KEY` | **YES** | `AIzaSyB9b...` | `AIzaSyB9b...` | Firebase JS SDK client API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | **YES** | `universal-wholesale.firebaseapp.com` | `universal-wholesale.firebaseapp.com` | Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | **YES** | `universal-wholesale` | `universal-wholesale` | Firebase Cloud project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | **YES** | `universal-wholesale.firebasestorage.app` | `universal-wholesale.firebasestorage.app` | Firebase Storage bucket URI |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | **YES** | `475342792836` | `475342792836` | Firebase Sender ID |
| `VITE_FIREBASE_APP_ID` | **YES** | `1:475342792836:web:1833b...` | `1:475342792836:web:1833b...` | Firebase Web App ID |

---

## 🖥️ Backend Environment Variables (`server/.env`)

These variables configure Node.js server options, MongoDB Atlas connection, JWT tokens, and CORS.

| Variable Name | Required | Local Dev Example | Production Example | Description |
|---|---|---|---|---|
| `NODE_ENV` | **YES** | `development` | `production` | Server execution environment mode |
| `PORT` | No | `5000` | `10000` | HTTP listening port (assigned by Render) |
| `MONGODB_URI` | **YES** | `mongodb+srv://...` | `mongodb+srv://...` | MongoDB Atlas cluster connection string |
| `JWT_SECRET` | **YES** | `dev-jwt-secret-key-12345` | `prod-random-64-byte-hex-string` | Secret key used to sign & verify JWT tokens |
| `JWT_EXPIRES_IN` | No | `15m` | `15m` | Access token lifespan (e.g. 15 minutes) |
| `JWT_REFRESH_EXPIRES_IN` | No | `7d` | `7d` | Refresh token lifespan (e.g. 7 days) |
| `CLIENT_URL` | **YES** | `http://localhost:5173` | `https://universal-wholesale-mu.vercel.app` | Allowed CORS origins (comma-separated) |

---

## ☁️ Optional Third-Party Services (Integrations)

### Cloudinary (Media Hosting)
| Variable Name | Required | Description |
|---|---|---|
| `CLOUDINARY_CLOUD_NAME` | Optional | Cloudinary account name |
| `CLOUDINARY_API_KEY` | Optional | Cloudinary API Key |
| `CLOUDINARY_API_SECRET` | Optional | Cloudinary API Secret |

### Email Notifications (Resend API)
| Variable Name | Required | Description |
|---|---|---|
| `RESEND_API_KEY` | Optional | Resend transaction email API Key |
| `EMAIL_FROM` | Optional | Verified sender email address |

### WhatsApp Notifications (Ultramsg / Cloud API)
| Variable Name | Required | Description |
|---|---|---|
| `WHATSAPP_PROVIDER` | Optional | `cloud` or `ultramsg` |
| `WHATSAPP_ACCESS_TOKEN` | Optional | Meta WhatsApp Access Token |
| `WHATSAPP_PHONE_NUMBER_ID` | Optional | Meta WhatsApp Phone Number ID |

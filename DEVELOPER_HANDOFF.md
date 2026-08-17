# Developer Handoff & Architecture Maintainer Guide

Welcome to the **Universal Wholesale** monorepo! This document provides an in-depth technical walkthrough of the codebase, routing architecture, state management, authentication flows, API layer design, and deployment safeguards.

---

## 🏗️ Monorepo Architecture Overview

The repository is structured as a light monorepo containing two decoupled applications:
1. `client/`: React 19 Single Page Application built with Vite 8.
2. `server/`: Node.js Express REST API server communicating with MongoDB Atlas.

```
UniversalWholesale-Demo/
├── client/                     # React + Vite Frontend
│   ├── src/
│   │   ├── admin/              # Admin state & specific modules
│   │   ├── app/                # Global providers & initializers
│   │   ├── components/         # UI component library
│   │   ├── config/             # Zod environment validator (env.js)
│   │   ├── contexts/           # React contexts
│   │   ├── firebase/           # Firebase SDK setup
│   │   ├── hooks/              # Custom data hooks (useProducts, useOrders, etc.)
│   │   ├── pages/              # Storefront & Admin page components
│   │   ├── routes/             # Router & ProtectedRoute guards
│   │   ├── services/           # Centralized API client & interceptors
│   │   ├── stores/             # Zustand global stores
│   │   ├── styles/             # Modular CSS tokens
│   │   └── utils/              # Product image mappers & currency formatters
├── server/                     # Express REST API Server
│   ├── src/
│   │   ├── config/             # DB & env settings
│   │   ├── controllers/        # Express handlers
│   │   ├── middleware/         # Auth verification, error handling, rate limiters
│   │   ├── models/             # Mongoose DB schemas
│   │   ├── routes/             # Express API routes (/api/*)
│   │   ├── app.js              # Express setup, CORS, health endpoints
│   │   └── index.js            # Node HTTP server listener
```

---

## 🌐 Centralized API Routing Architecture

### 1. Centralized Axios Instance (`client/src/services/api/axios.js`)
All HTTP communications flow through a single, shared Axios instance (`apiClient`).
```javascript
import axios from 'axios'
import { env } from '../../config/env'

let baseURL = env.apiBaseUrl.replace(/\/$/, '')
if (!baseURL.endsWith('/api')) {
  baseURL += '/api'
}

export const apiClient = axios.create({
  baseURL,
  timeout: 15_000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
})
```

### 2. Clean Service Endpoints Rule
Features define endpoints **WITHOUT `/api`** in service files (e.g., `products.api.js`, `orders.api.js`, `auth.api.js`):
- `productsApi`: `/products`, `/products/:id`, `/products/featured`
- `ordersApi`: `/orders`, `/orders/:id`, `/orders/:id/status`
- `authApi`: `/auth/login`, `/auth/register`, `/auth/refresh`, `/auth/me`

Because `apiClient`'s `baseURL` guarantees the `/api` suffix (`https://universalwholesale.onrender.com/api`), calling `apiClient.get('/products')` resolves automatically to `https://universalwholesale.onrender.com/api/products`.

---

## 🔑 Authentication Architecture (Dual JWT + Firebase)

The application supports both custom JWT authentication (backed by MongoDB) and Firebase Authentication.

### JWT Token Lifecycle
1. **Login Request**: `authApi.login({ email, password })` hits `POST /api/auth/login`.
2. **Token Storage**: On HTTP 200, access token is stored in memory / local storage via `tokenStorage.js`.
3. **Request Interceptor** (`client/src/services/api/interceptors.js`): Automatically attaches `Authorization: Bearer <accessToken>` to every outgoing request.
4. **401 Unauthorized Response**: If an access token expires:
   - Response interceptor intercepts 401.
   - Pauses queued requests and triggers single `authApi.refreshToken(refreshToken)` call (`POST /api/auth/refresh`).
   - Retries original queued requests seamlessly.

> [!IMPORTANT]
> `setupInterceptors()` is invoked at top-level load time in [`client/src/main.jsx`](file:///c:/Users/Badri/Documents/UniversalWholesale-Demo/client/src/main.jsx) so interceptors are active from line 1 of application startup.

---

## 🛡️ CORS & Production Security Configuration

In [`server/src/app.js`](file:///c:/Users/Badri/Documents/UniversalWholesale-Demo/server/src/app.js), CORS uses an explicit allowlist:
```javascript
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
```
- `credentials: true` enables HTTP cookies & bearer headers.
- Allowed Methods: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`.

---

## ⚠️ Common Developer Pitfalls & Avoidances

1. **NEVER hardcode `localhost` in production**: `client/src/config/env.js` will throw an explicit `[PRODUCTION ERROR]` if `VITE_API_URL` is omitted during Vercel builds.
2. **Case Sensitivity**: Windows file systems ignore casing (e.g. `useOrders.js` vs `useorders.js`), but Linux CI (Vercel) fails build if imports mismatch casing. Always maintain exact case matching.
3. **Husky Prepare Safeguard**: `client/package.json` contains `"prepare": "husky client/.husky || true"` so CI builds do not break when Husky is omitted in production installs.

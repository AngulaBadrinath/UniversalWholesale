# Complete Production Deployment Guide

This guide provides end-to-end instructions for deploying **Universal Wholesale** to production platforms: **Vercel** for the React frontend, **Render** for the Express backend REST API, and **MongoDB Atlas** for the database.

---

## 🏗️ Production Architecture Summary

| Layer | Platform | Live URL / Endpoint | Target Directory |
|---|---|---|---|
| **Frontend SPA** | Vercel | `https://universal-wholesale-mu.vercel.app` | `client/` |
| **Backend REST API** | Render | `https://universalwholesale.onrender.com` | `server/` |
| **Database** | MongoDB Atlas | Cluster Connection String | Cloud Managed |
| **Source Control** | GitHub | `https://github.com/AngulaBadrinath/UniversalWholesale.git` | `main` branch |

---

## ⚡ Vercel Frontend Deployment

### 1. Vercel Project Setup
- **Project Name**: `universal-wholesale`
- **Framework Preset**: `Vite`
- **Root Directory**: `client`

### 2. Build & Deploy Commands
- **Build Command**: `pnpm build`
- **Install Command**: `pnpm install`
- **Output Directory**: `dist`
- **Node.js Version**: `20.x` or `22.x`

### 3. Vercel Environment Variables

| Key | Value | Purpose |
|---|---|---|
| `VITE_API_URL` | `https://universalwholesale.onrender.com/api` | Base URL pointing to Render API |
| `VITE_APP_NAME` | `Universal Wholesale` | App display name |
| `VITE_FIREBASE_API_KEY` | `AIzaSyB9b5lWJhdT2Vic4UIcQPSq-8OuBrbNDXU` | Firebase Client Key |
| `VITE_FIREBASE_AUTH_DOMAIN` | `universal-wholesale.firebaseapp.com` | Firebase Auth Domain |
| `VITE_FIREBASE_PROJECT_ID` | `universal-wholesale` | Firebase Project ID |

### 4. SPA Routing Rewrites (`client/vercel.json`)
To ensure React Router routes (`/products`, `/checkout`, `/admin/dashboard`) work on page refresh:
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

---

## 🖥️ Render Backend Deployment

### 1. Render Service Setup
- **Service Type**: `Web Service`
- **Name**: `universalwholesale`
- **Environment**: `Node`
- **Root Directory**: `server`

### 2. Build & Start Commands
- **Build Command**: `pnpm install`
- **Start Command**: `pnpm start` (`node src/index.js`)
- **Health Check Path**: `/health` (or `/`)

### 3. Render Environment Variables

| Key | Value | Purpose |
|---|---|---|
| `NODE_ENV` | `production` | Production environment flag |
| `PORT` | `10000` (assigned by Render) | Server listening port |
| `CLIENT_URL` | `https://universal-wholesale-mu.vercel.app` | CORS allowed frontend origins |
| `MONGODB_URI` | `mongodb+srv://...` | MongoDB Atlas database URI |
| `JWT_SECRET` | `your-secure-production-jwt-secret` | Token signature secret |

---

## 🍃 MongoDB Atlas Database Setup

1. Create a MongoDB Atlas cluster.
2. In **Network Access**, whitelist Render IP addresses (or `0.0.0.0/0` for cloud deployment).
3. Create a Database User with read/write access.
4. Copy connection string into Render `MONGODB_URI` environment variable.

---

## 🔄 Redeployment & Rollback Procedures

### Automatic Redeployment
Every push to `main` branch on GitHub automatically triggers builds on Vercel and Render.

### Manual Rollback
- **Vercel**: Go to **Deployments**, select a previous healthy build, and click **Promote to Production**.
- **Render**: Go to **Deploys**, find the last successful commit, and click **Rollback to this build**.

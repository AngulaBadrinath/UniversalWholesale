# Changelog

All notable changes to the **Universal Wholesale** project are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-08-17 (Initial Production Release)

### 🚀 Features Added
- **Customer Storefront**: Product catalog browsing, category filtering, instant search, pagination, cart drawer, checkout workflow, and order history.
- **Admin Dashboard**: Real-time business metrics, sales revenue stats, low-stock inventory alerts, product CRUD, category management, order fulfillment status updates, and customer directory management.
- **Authentication System**: Dual authentication supporting JWT bearer tokens (MongoDB backed) and Firebase Authentication with password reset and profile editing.
- **Production Health Endpoints**: Added `GET /` (application metadata) and `GET /health` (dynamic Mongoose connection check).

### 🛠️ Production Hardened & Fixed
- **Centralized `/api` Routing**: Standardized `apiClient` base URL resolution in `axios.js` and removed hardcoded `/api` prefixes from feature service calls.
- **VITE_API_URL Enforcement**: Prevented silent localhost fallbacks in production by throwing explicit build/runtime errors when `VITE_API_URL` is unconfigured.
- **Linux Case-Sensitivity Fix**: Renamed `useorders.js` to `useOrders.js` via `git mv` to fix Vercel CI Linux build failures.
- **Husky CI Protection**: Updated `"prepare"` script in `client/package.json` to avoid breaking Vercel automated installs.
- **SPA Rewrites**: Added `client/vercel.json` rewrite rules to handle React Router client-side page refreshes.

### 📌 Known Limitations
- Free-tier Render server instances sleep after 15 minutes of inactivity (takes 15-30 seconds to cold start).

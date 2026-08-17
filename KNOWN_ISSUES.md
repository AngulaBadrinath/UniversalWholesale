# Known Issues & Defect Classification Log

This document tracks all identified, resolved, and remaining operational notes for the **Universal Wholesale** application.

---

## 📊 Defect Severity Definitions

- **P0 — Critical**: Blocks core customer purchase flow, authentication, or server availability. (Must be 0 for release).
- **P1 — High**: Significant functional defect without workaround. (Must be 0 for release).
- **P2 — Medium**: Minor operational defect with straightforward workaround.
- **P3 — Low**: Cosmetic, formatting, or minor UX enhancement.

---

## 🛑 Critical Defect Log (All Resolved Prior to Release)

### [RESOLVED] P0-01: Homepage Product Card "Add to Cart" Ghost Action
- **Description**: Products added from homepage sections (*Featured Products*, *Latest Products*) fired a toast notification but failed to enter the shopping cart.
- **Root Cause**: `HomePage.jsx` rendered `ProductCard` components without passing `onAddToCart` handlers or `quantity` state. `ProductCard` executed `onAddToCart?.(product, 1)` which evaluated as a no-op.
- **Fix Applied**: Updated `ProductCard.jsx` to automatically bind to `useCart()` as a built-in fallback handler when `onAddToCart` is omitted. Normalized product ID matching in `useCartStore.js`.
- **Status**: **RESOLVED & VERIFIED** (Pushed in Commit `c322ec9`).

### [RESOLVED] P0-02: Vercel Linux Case-Sensitivity Build Failure
- **Description**: Local build succeeded on Windows, but Vercel deployment failed with `Cannot find module '../hooks/useOrders'`.
- **Root Cause**: Windows file system is case-insensitive (`useorders.js` vs `useOrders.js`), but Vercel Linux containers strictly enforce case sensitivity.
- **Fix Applied**: Renamed file to `useOrders.js` via `git mv` so Git index matches exact camelCase import paths.
- **Status**: **RESOLVED & VERIFIED** (Pushed in Commit `1feac80`).

### [RESOLVED] P0-03: Silent Localhost Fallback in Production
- **Description**: Frontend attempts to call `http://localhost:5000/api` when deployed on Vercel if `VITE_API_BASE_URL` is empty.
- **Root Cause**: `client/src/config/env.js` evaluated `"" || 'http://localhost:5000/api'`.
- **Fix Applied**: Standardized variable to `VITE_API_URL` and enforced an explicit error if `VITE_API_URL` is unconfigured during production builds.
- **Status**: **RESOLVED & VERIFIED** (Pushed in Commit `c449b61`).

---

## ℹ️ Minor Operational Notes (Low / Informational)

### [INFORMATIONAL] P3-01: Render Free Tier Cold Start Latency
- **Severity**: P3 (Low / Infrastructure Behavior)
- **Description**: The first HTTP request to `https://universalwholesale.onrender.com` takes 15 to 30 seconds after 15 minutes of server inactivity.
- **Workaround**: Send a warm-up ping to `/health` prior to client demonstrations, or upgrade Render service to a Paid instance ($7/month).
- **Risk**: Low. After initial wake-up, subsequent requests respond in < 150ms.

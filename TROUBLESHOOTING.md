# Troubleshooting & Diagnostics Guide

This document provides step-by-step solutions for common operational issues, build errors, and runtime failures across the **Universal Wholesale** application.

---

## 🛑 Common Runtime & Deployment Issues

### 1. Render Backend "First Request Slow / Sleeping"
- **Symptom**: The first API call takes 15 to 30 seconds to return data.
- **Cause**: Render free-tier web services sleep after 15 minutes of inactivity.
- **Fix**: Ping `https://universalwholesale.onrender.com/health` 1 minute before client demonstrations, or upgrade Render service to a Paid instance ($7/month).

### 2. Vercel "Module Not Found" Linux Build Failure
- **Symptom**: Local build succeeds on Windows (`pnpm build`), but Vercel fails with `Cannot find module '../hooks/useOrders'`.
- **Cause**: Case sensitivity mismatch between Windows file system (case-insensitive) and Vercel Linux container (case-sensitive).
- **Fix**: Verify file name on disk matches exact casing in import statements (e.g. `useOrders.js` vs `useorders.js`). Use `git mv` to commit case renames.

### 3. Firebase "auth/unauthorized-domain" Error
- **Symptom**: Firebase popup login fails with `This domain is not authorized for OAuth operations`.
- **Cause**: The Vercel deployment URL (e.g., `universal-wholesale-mu.vercel.app`) is missing from Firebase Console authorized domains.
- **Fix**: Go to **Firebase Console -> Authentication -> Settings -> Authorized Domains** and add `universal-wholesale-mu.vercel.app`.

### 4. CORS Policy Blocked (`Access-Control-Allow-Origin`)
- **Symptom**: Browser console logs `CORS policy: Origin https://... not allowed`.
- **Cause**: The frontend URL is not listed in `server/src/app.js` or `CLIENT_URL` environment variable.
- **Fix**: Add the frontend URL to `CLIENT_URL` variable in Render environment settings.

---

## 🔍 HTTP Status Code Diagnostics

| Status Code | Description | Recommended Action |
|---|---|---|
| **401 Unauthorized** | Expired or missing JWT token | Check login status or token refresh interceptor in `interceptors.js` |
| **403 Forbidden** | Non-admin user attempting admin endpoint | Log in with seeded admin credentials |
| **404 Not Found** | Unmatched endpoint or client route refresh | Verify `client/vercel.json` SPA rewrite rule exists |
| **500 Server Error** | Server exception or database disconnection | Inspect Render runtime logs for database connection errors |

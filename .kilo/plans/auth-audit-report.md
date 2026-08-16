# Universal Wholesale — Authentication Architecture Audit Report

**Date:** 2026-08-13  
**Scope:** Frontend + Backend authentication flows  
**Status:** Analysis Only — No code modified  

---

## 1. Authentication Architecture Diagram

```
┌────────────────────────────────────────────────────────────────────┐
│                         CLIENT (Frontend)                          │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌──────────────┐        ┌──────────────┐        ┌──────────────┐ │
│  │   Firebase   │        │   Zustand    │        │  localStorage │ │
│  │   Auth       │        │   Stores     │        │  tokenStorage │ │
│  │              │        │              │        │               │ │
│  │  • user      │        │  • user      │        │  • accessToken│ │
│  │  • isAuth    │        │  • isAuth    │        │  • refreshToken│ │
│  │  • loading   │        │  • tokens    │        │               │ │
│  └──────┬───────┘        └──────┬───────┘        └──────┬───────┘ │
│         │                       │                       │          │
│         │  onAuthStateChanged   │                       │          │
│         │  signIn / signOut     │                       │          │
│         │                       │                       │          │
│  ┌──────▼───────────────────────▼───────────────────────▼───────┐ │
│  │                   AuthContext / useAuth()                    │ │
│  │  Provides: user, loading, login, logout                      │ │
│  └───────────────────────────┬─────────────────────────────────┘ │
│                              │                                     │
│  ┌───────────────────────────▼─────────────────────────────────┐ │
│  │                    Axios Interceptor                         │ │
│  │  • Request: attach Bearer token                             │ │
│  │  • Response: on 401 → refresh lock / queue                  │ │
│  │  • Dispatch UNAUTHORIZED_EVENT on failure                   │ │
│  └───────────────────────────┬─────────────────────────────────┘ │
│                              │                                     │
│  ┌───────────────────────────▼─────────────────────────────────┐ │
│  │                  React Query / API Calls                     │ │
│  │  • useOrders, useProfile, etc.                               │ │
│  │  • retry: 1                                                 │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │                  App.jsx UnauthorizedHandler                  │ │
│  │  • Listens for UNAUTHORIZED_EVENT                            │ │
│  │  • Clears BOTH customer + admin stores                       │ │
│  │  • Navigates to /login                                       │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────┐
│                         SERVER (Backend)                           │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌──────────────┐        ┌──────────────┐        ┌─────────────┐ │
│  │ JWT Access   │        │ JWT Refresh  │        │  MongoDB    │ │
│  │ Token        │        │ Token        │        │  User Doc   │ │
│  │              │        │              │        │             │ │
│  │ • 15m expiry │        │ • 7d expiry  │        │ • refreshToken│ │
│  │ • signed w/  │        │ • signed w/  │        │ • isActive  │ │
│  │   JWT_SECRET │        │   JWT_SECRET │        │ • role      │ │
│  └──────┬───────┘        └──────┬───────┘        └──────┬──────┘ │
│         │                       │                       │         │
│         │  protect middleware   │                       │         │
│         │  verify signature     │                       │         │
│         │                       │                       │         │
│  ┌──────▼───────────────────────▼───────────────────────▼───────┐ │
│  │                   Auth Controller                             │ │
│  │  • POST /auth/register → issue tokens                         │ │
│  │  • POST /auth/login → issue tokens                            │ │
│  │  • POST /auth/refresh → validate, rotate, issue new           │ │
│  │  • POST /auth/logout → clear refreshToken in DB               │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘

DATA FLOW:
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Client  │────▶│  Client  │────▶│  Client  │────▶│  Server  │
│ Firebase │     │localStore│     │ Bearer   │     │ JWT      │
│ Auth     │     │ JWT      │     │ Header   │     │ Verify   │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
```

---

## 2. Authentication Lifecycle

### Register

1. Firebase `createUserWithEmailAndPassword`
2. Backend `POST /auth/register` → creates user, issues JWT pair
3. Response stores `accessToken` + `refreshToken` in `localStorage`
4. Firebase user stored in `useAuthStore`
5. **Issue:** No synchronization between Firebase user and JWT tokens

### Login

1. Firebase `signInWithEmailAndPassword`
2. Backend `POST /auth/login` → validates, issues JWT pair
3. Response stores tokens in `localStorage`
4. Firebase user updated in `useAuthStore`
5. **Issue:** Two separate sources of truth

### Protected Request

1. React Query calls API
2. Interceptor attaches `Bearer <accessToken>`
3. Server validates token → 200 or 401
4. On 401: interceptor tries refresh
5. On refresh success: retry original request
6. On refresh failure: dispatch `UNAUTHORIZED_EVENT`

### Refresh

1. Interceptor catches 401
2. Sets `_retry = true` on request
3. If `isRefreshing = false`: starts refresh request
4. If `isRefreshing = true`: queues request
5. On success: resolves all queued requests with new token
6. On failure: rejects all queued requests, dispatches event
7. **Issue:** Event dispatched once per queued request, not once total

### Logout

1. Customer: `useAuthStore.logout()` → Firebase `signOut` only
2. **Issue:** JWT tokens NOT cleared from `localStorage`
3. Admin: `useAdminAuthStore.logout()` → clears tokens + session
4. Global handler: clears both stores + tokens, navigates to `/login`

---

## 3. Every Bug Found

| # | Bug | Severity |
|---|-----|----------|
| 1 | `UNAUTHORIZED_EVENT` dispatched once per queued request (N times for N requests) | Critical |
| 2 | Admin auth cleared by customer auth failure (global handler couples both) | Critical |
| 3 | Customer logout doesn't clear JWT tokens from `localStorage` | High |
| 4 | Dual auth state mismatch: Firebase user ≠ JWT token validity | High |
| 5 | React Query `retry: 1` amplifies 401s with duplicate interceptor calls | Medium |
| 6 | No guard prevents refresh attempts after `UNAUTHORIZED_EVENT` dispatched | Medium |
| 7 | `ProtectedRoute` checks Firebase user, not JWT validity | Medium |
| 8 | `useAuthStore.logout()` doesn't clear tokens, only Firebase session | Medium |

---

## 4. Root Cause of Every Bug

### BUG 1 — Multiple Event Dispatches

**Location:** `client/src/services/api/interceptors.js`  
**Root Cause:** When refresh fails, `processQueue(err, null)` rejects all queued requests. But each queued request also has a `.catch()` handler on `refreshPromise.then(...)` that independently dispatches `UNAUTHORIZED_EVENT`. If 5 requests are queued, the event fires 5 times.

### BUG 2 — Admin/Customer Auth Coupling

**Location:** `client/src/App.jsx`  
**Root Cause:** `UnauthorizedHandler` clears BOTH `useAuthStore` AND `useAdminAuthStore`. A single customer-facing 401 (e.g., Orders page) logs out the admin simultaneously because there's only one global event.

### BUG 3 — Token Leak on Customer Logout

**Location:** `client/src/stores/useAuthStore.js`  
**Root Cause:** `useAuthStore.logout()` calls `authService.logout()` which is Firebase `signOut()`. It never calls `tokenStorage.clearTokens()`. The JWT tokens persist in `localStorage` after logout.

### BUG 4 — Dual Auth State Mismatch

**Location:** `client/src/contexts/AuthContext.jsx`, `client/src/stores/useAuthStore.js`  
**Root Cause:** The app maintains two independent auth systems:
- Firebase Auth → `useAuthStore.user` → `ProtectedRoute` decision
- JWT tokens → `tokenStorage` → API authorization

These can diverge: Firebase session active but JWT expired, or Firebase logged out but JWT still present.

### BUG 5 — React Query Retry Amplification

**Location:** `client/src/app/providers/AppProviders.jsx`  
**Root Cause:** `AppProviders` sets `retry: 1`. When a query fails with 401:
1. React Query retries automatically
2. Retry goes through interceptor
3. Interceptor sees `_retry = true` on original, but the retry is a NEW request config
4. New request gets `_retry = false`, triggers another refresh attempt
5. Results in duplicate refresh attempts per failed query

### BUG 6 — No Post-Unauthorized Guard

**Location:** `client/src/services/api/interceptors.js`  
**Root Cause:** After `UNAUTHORIZED_EVENT` is dispatched and `UnauthorizedHandler` begins navigation, there's no global flag preventing further refresh attempts from in-flight requests that haven't resolved yet.

### BUG 7 — ProtectedRoute Uses Wrong Auth Source

**Location:** `client/src/routes/ProtectedRoute.jsx`  
**Root Cause:** `ProtectedRoute` checks `useAuth().user` (Firebase). It doesn't verify JWT token presence or validity. A user with an expired JWT but valid Firebase session passes route guard but fails all API calls.

### BUG 8 — Logout Incomplete

**Location:** `client/src/stores/useAuthStore.js`  
**Root Cause:** `useAuthStore.logout()` only handles Firebase. The JWT tokens remain until the interceptor eventually fails and the global handler cleans them up—if it ever fires.

---

## 5. Priority

| Priority | Bugs |
|----------|------|
| **Critical** | #1 (multiple event dispatches), #2 (admin/customer coupling) |
| **High** | #3 (token leak on logout), #4 (dual state mismatch) |
| **Medium** | #5 (React Query retry), #6 (no post-unauthorized guard), #7 (wrong auth source), #8 (incomplete logout) |

---

## 6. Connected Bugs

### Chain A — Observed in Screenshot (Orders Page Stuck After Logout)

```
BUG 4 (Dual state mismatch)
    ↓
BUG 3 (Token leak on logout)
    ↓
BUG 1 (Multiple event dispatches)
    ↓
BUG 2 (Admin also logged out)
```

**Explanation:**
1. User's JWT expires while Firebase session remains active (BUG 4)
2. User manually logs out via Firebase, but JWT tokens persist (BUG 3)
3. Page reloads, Firebase restores session, but JWT is expired
4. API calls fail with 401, triggering refresh
5. Refresh fails (expired/invalid refresh token)
6. BUG 1: Event dispatched multiple times
7. BUG 2: Admin also logged out

### Chain B — Intermittent Order Failures

```
BUG 5 (React Query retry)
    ↓
BUG 1 (Multiple event dispatches)
    ↓
Navigation flicker / loop
```

**Explanation:**
1. React Query retries failed 401 requests
2. Multiple simultaneous refresh attempts
3. Event dispatched multiple times
4. Navigation flicker / loop

---

## 7. Files Requiring Modification

| File | Bug(s) | Type |
|------|--------|------|
| `client/src/services/api/interceptors.js` | #1, #5, #6 | Fix |
| `client/src/App.jsx` | #2 | Fix |
| `client/src/stores/useAuthStore.js` | #3, #8 | Fix |
| `client/src/routes/ProtectedRoute.jsx` | #7 | Fix |
| `client/src/app/providers/AppProviders.jsx` | #5 | Fix |
| `client/src/contexts/AuthContext.jsx` | #4 | Refactor |

---

## 8. Safe Implementation Strategy

### Do NOT

- Remove Firebase Auth
- Remove JWT auth
- Change backend auth endpoints
- Break existing login/register flows
- Modify server-side authentication

### Do

1. **Single source of truth:** Make `useAuthStore` the single source for BOTH Firebase user AND JWT tokens
2. **Single logout path:** Customer logout clears Firebase + JWT tokens + navigates
3. **Single unauthorized event:** Dispatch `UNAUTHORIZED_EVENT` exactly once per refresh failure
4. **Separate event handlers:** Customer and admin auth should have independent unauthorized handlers
5. **Fix React Query retry:** Disable retry on 401, or set `retry: false` globally
6. **Guard refresh:** Add global flag to prevent refresh after logout decision

### Order of Changes

1. Fix `interceptors.js` — single event dispatch, post-unauthorized guard
2. Fix `App.jsx` — separate customer/admin handlers
3. Fix `useAuthStore.logout()` — clear tokens
4. Fix `ProtectedRoute` — check JWT presence, not just Firebase user
5. Fix `AppProviders` — disable React Query retry on 401

---

## 9. Files Requiring Changes

**6 files** require modification:

1. `client/src/services/api/interceptors.js` — rewrite refresh queue to dispatch event once
2. `client/src/App.jsx` — split unauthorized handlers for customer/admin
3. `client/src/stores/useAuthStore.js` — add token cleanup to logout
4. `client/src/routes/ProtectedRoute.jsx` — add JWT token check
5. `client/src/app/providers/AppProviders.jsx` — disable React Query retry on 401
6. `client/src/contexts/AuthContext.jsx` — optionally sync Firebase/JWT state

---

## 10. Approval Required

**READY TO IMPLEMENT ONCE APPROVED.**

No code has been modified during this audit. All findings are based on static analysis of the current codebase.

---

*End of Report*

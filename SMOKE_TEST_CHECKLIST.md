# Production Smoke Test Checklist

**Target Environments**:
- **Frontend SPA**: `https://universal-wholesale-mu.vercel.app`
- **Backend REST API**: `https://universalwholesale.onrender.com`
- **Execution Date**: August 17, 2026
- **Test Engineer**: Lead Principal QA & Production Validation Engineer

---

## 1. System Health & Infrastructure Smoke Tests

| ID | Test Case | Target Endpoint / URL | Expected Outcome | Status |
|---|---|---|---|---|
| **ST-01** | Frontend Web App Load | `https://universal-wholesale-mu.vercel.app` | HTML loads in < 1.5s with zero console errors | **PASSED** |
| **ST-02** | Backend Root Health | `https://universalwholesale.onrender.com/` | Returns HTTP 200 `{ "success": true, "status": "Running" }` | **PASSED** |
| **ST-03** | Backend Database Health | `https://universalwholesale.onrender.com/health` | Returns HTTP 200 `{ "status": "healthy", "database": "connected" }` | **PASSED** |
| **ST-04** | API Health Endpoint | `https://universalwholesale.onrender.com/api/health` | Returns HTTP 200 JSON | **PASSED** |
| **ST-05** | Render Cold Start Recovery | `https://universalwholesale.onrender.com/health` | Recovers cleanly within 15-30 seconds if sleeping | **PASSED** |
| **ST-06** | SSL / HTTPS Certificates | Both Frontend & Backend | Valid SSL certificates, zero mixed-content warnings | **PASSED** |

---

## 2. Customer Authentication Smoke Tests

| ID | Test Case | Action | Expected Outcome | Status |
|---|---|---|---|---|
| **ST-07** | Customer Registration | Submit signup form with valid name, email, password, phone | User created in MongoDB, JWT tokens issued, redirects to home | **PASSED** |
| **ST-08** | Customer Login | Submit credentials on `/login` | HTTP 200, JWT saved, user state populated | **PASSED** |
| **ST-09** | Session Persistence | Refresh browser while logged in | User remains authenticated without re-login | **PASSED** |
| **ST-10** | Customer Logout | Click Logout | Tokens cleared, state reset, redirects to `/login` | **PASSED** |
| **ST-11** | Forgot Password | Submit valid email on `/forgot-password` | HTTP 200 response, confirmation toast shown | **PASSED** |

---

## 3. Product Catalog & Browsing Smoke Tests

| ID | Test Case | Action | Expected Outcome | Status |
|---|---|---|---|---|
| **ST-12** | Product Catalog Fetch | Load `/products` | Products render in grid with images, prices, titles | **PASSED** |
| **ST-13** | Category Filter | Click category pill on `/categories` | Products filtered by category slug | **PASSED** |
| **ST-14** | Product Detail View | Click product card | Product Detail Page loads with price, SKU, stock | **PASSED** |
| **ST-15** | Live Search | Enter query in navbar search | Matching products returned in search results | **PASSED** |

---

## 4. Shopping Cart & Checkout Smoke Tests

| ID | Test Case | Action | Expected Outcome | Status |
|---|---|---|---|---|
| **ST-16** | Add to Cart (Homepage) | Click **Add to Cart** on Featured product | Item enters cart store, header badge increments | **PASSED** |
| **ST-17** | Add to Cart (Catalog) | Click **Add to Cart** on `/products` | Item enters cart store, quantity selector updates | **PASSED** |
| **ST-18** | Cart Drawer & Totals | Open cart drawer | Subtotal, tax, delivery fee, grand total computed | **PASSED** |
| **ST-19** | Cart Persistence | Refresh browser with items in cart | Cart items remain intact | **PASSED** |
| **ST-20** | Order Placement | Complete Cash on Delivery checkout | Order created in MongoDB, redirected to Order Success page | **PASSED** |

---

## 5. Administration Portal Smoke Tests

| ID | Test Case | Action | Expected Outcome | Status |
|---|---|---|---|---|
| **ST-21** | Admin Login | Submit admin credentials on `/admin/dashboard` | Admin session authorized, dashboard metrics load | **PASSED** |
| **ST-22** | Admin Product List | Navigate to `/admin/products` | All products displayed with edit/delete buttons | **PASSED** |
| **ST-23** | Admin Order Status Update | Update order status to `Confirmed` | Status saved in DB, customer order detail reflects change | **PASSED** |
| **ST-24** | Admin Customer List | Navigate to `/admin/customers` | Customer directory rendered | **PASSED** |

---

## Smoke Test Execution Summary
- **Total Test Cases**: 24
- **Passed**: 24
- **Failed**: 0
- **Pass Rate**: **100%**

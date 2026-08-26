# Universal Wholesale — Phase 4A.1 Pricing Model Report
## Three-State Pricing Model: MRP & Selling Price Relationship Upgrade

---

### Executive Summary

Universal Wholesale has successfully upgraded its pricing model to support wholesale and distribution economics where **Selling Price is permitted to exceed MRP (reference price)**. The previous blocking business rule `sellingPrice <= mrp` has been removed from both frontend and backend validation layers. 

The system now enforces a centralized **Three-State Pricing Model** across all layers (database, business logic, cart aggregation, checkout, order persistence, invoices, and customer-facing UI) with mathematical guarantees against negative discounts or misleading customer savings.

---

### 1. Client Requirement & Problem Statement

In wholesale distribution and B2B commerce:
- Reference prices (MRP / List price) may represent standard retail baseline, manufacturer guidelines, or historical catalog figures.
- Legitimate economic factors—such as small-order handling, cold-chain transport, repackaging, low-quantity surcharges, or wholesale distribution costs—require selling prices to sometimes exceed the reference price.
- The previous restriction `sellingPrice <= mrp` was blocking valid wholesale catalog operations.

**Approved Directive**:
1. Remove `sellingPrice <= mrp` validation constraint.
2. Establish a clear, deterministic Three-State Pricing Model.
3. Protect customer UX so markup / premium states are NEVER presented as negative discounts (e.g. `-$0.21` or `-21% OFF`).
4. Preserve full USD 2-decimal precision (Phase 4A) and Search Master capabilities (Phase 4B).

---

### 2. The Three-State Pricing Model Specification

| Pricing State | Condition | Business Meaning | UI Display & Badge Rules | Savings & Discount Values |
| :--- | :--- | :--- | :--- | :--- |
| **1. DISCOUNT** | `MRP > Selling Price` | Below reference price | Struck-through MRP, prominent selling price, `13% OFF` badge, `Save $15.50` | `savings = roundCurrency(MRP - SellingPrice)`<br/>`discountPercent = Math.round(((MRP - SP)/MRP)*100)`<br/>`formattedSavings = "$XX.XX"`<br/>`formattedDiscount = "XX% OFF"` |
| **2. EQUAL** | `MRP === Selling Price` | Equal to reference price | Prominent selling price only. Strikethrough hidden. No discount badges, no savings text | `savings = 0`<br/>`discountPercent = 0`<br/>`formattedSavings = null`<br/>`formattedDiscount = null` |
| **3. PREMIUM / MARKUP** | `MRP < Selling Price` | Above reference price | Prominent selling price only. Strikethrough hidden. No discount badges, no "OFF", no savings text | `savings = 0`<br/>`discountPercent = 0`<br/>`formattedSavings = null`<br/>`formattedDiscount = null` |

---

### 3. Centralized Pricing Utility (`getPricingState`)

To eliminate code duplication and discrepancies, a canonical pricing evaluation function was implemented symmetrically in backend and frontend:

- **Server**: `server/src/utils/money.js` &rarr; `getPricingState(mrp, sellingPrice)`
- **Client**: `client/src/utils/formatCurrency.js` &rarr; `getPricingState(mrp, sellingPrice)`

#### Implementation:
```javascript
export function getPricingState(mrpInput, sellingPriceInput) {
  const sellingPrice = roundCurrency(Number(sellingPriceInput) || 0)
  const mrp = mrpInput != null && mrpInput !== '' ? roundCurrency(Number(mrpInput)) : sellingPrice

  if (mrp > sellingPrice) {
    const diff = roundCurrency(mrp - sellingPrice)
    const pct = mrp > 0 ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0
    return {
      state: 'discount',
      isDiscount: true,
      isEqual: false,
      isPremium: false,
      hasDiscount: true,
      difference: diff,
      savings: diff,
      discountPercent: pct,
      formattedSavings: formatCurrency(diff),
      formattedDiscount: `${pct}% OFF`,
    }
  }

  if (mrp < sellingPrice) {
    const diff = roundCurrency(sellingPrice - mrp)
    return {
      state: 'premium',
      isDiscount: false,
      isEqual: false,
      isPremium: true,
      hasDiscount: false,
      difference: diff,
      savings: 0,
      discountPercent: 0,
      formattedSavings: null,
      formattedDiscount: null,
    }
  }

  return {
    state: 'equal',
    isDiscount: false,
    isEqual: true,
    isPremium: false,
    hasDiscount: false,
    difference: 0,
    savings: 0,
    discountPercent: 0,
    formattedSavings: null,
    formattedDiscount: null,
  }
}
```

---

### 4. Codebase Modifications & Affected Files

| Component / Layer | File Path | Nature of Changes |
| :--- | :--- | :--- |
| **Server Money Utility** | `server/src/utils/money.js` | Exported canonical `getPricingState(mrp, sellingPrice)` with zero-negative guarantees. |
| **Client Money Utility** | `client/src/utils/formatCurrency.js` | Exported identical `getPricingState(mrp, sellingPrice)` for UI consumers. |
| **Server Product Validator** | `server/src/validators/product.validator.js` | Removed `.refine(sellingPrice <= mrp)` from `createProductSchema` and `updateProductSchema`. Preserved non-negative and 2-decimal checks. |
| **Client Form Schema** | `client/src/schemas/admin/productSchema.js` | Removed `.refine(sellingPrice <= mrp)` from `productSchema`. |
| **Admin Product Form** | `client/src/components/admin/products/ProductForm.jsx` | Added live price watching; renders non-blocking informational notice when `sellingPrice > mrp`: *"Selling price is above the reference price. No discount will be shown to customers."* |
| **Product Model** | `server/src/models/Product.js` | Pre-save hook uses `getPricingState` to assign non-negative `discount` percentage. |
| **Admin Controller** | `server/src/controllers/admin.controller.js` | Updated `createProduct` and `updateProduct` handlers to compute discount via `getPricingState`. |
| **Order Controller** | `server/src/controllers/order.controller.js` | `createOrder` computes line item savings only for discount state. Line item discount is 0 for equal/premium items. `discountAmount` accumulates strictly positive savings. |
| **Cart Store** | `client/src/stores/useCartStore.js` | `getDiscount()` calculates savings per-item via `getPricingState`. Premium items contribute $0 savings without diminishing discount from other items. |
| **Customer Product Card** | `client/src/components/ui/ProductCard.jsx` | Renders MRP strikethrough, save tag, and discount badge only when `pricing.isDiscount && pricing.savings > 0`. |
| **Product Detail Page** | `client/src/pages/ProductDetailPage.jsx` | Price card renders MRP reference line and savings badge only in `DISCOUNT` state. |
| **Order Item Component** | `client/src/components/ui/OrderItem.jsx` | Order item discount badge is displayed only when `pricing.isDiscount && discountPercent > 0`. |
| **Currency Unit Tests** | `server/test/currency.test.js` | Updated test to assert acceptance of `sellingPrice > mrp` under three-state pricing model. |
| **Pricing Unit Tests** | `server/test/pricing.test.js` | Comprehensive unit test suite covering all 6 required pricing cases, mixed cart aggregation, and negative protection. |

---

### 5. Admin & Customer Experience

#### Admin Product Management:
- **Creating / Updating Products**: Admin can enter `Selling Price > MRP` without validation errors or form blocks.
- **Visual Feedback**: When `Selling Price > MRP`, an inline amber notice displays immediately:
  *"Selling price is above the reference price. No discount will be shown to customers."*
- **Submission**: Works seamlessly without modals, popups, or multi-step confirmation dialogs.

#### Customer Catalog & Detail UX:
- **DISCOUNT Item** (MRP: $120.99, Selling: $105.49):
  - Strikethrough: `MRP: $120.99`
  - Selling Price: `$105.49`
  - Badges: `13% OFF`, `Save $15.50 (13% OFF)`
- **EQUAL Item** (MRP: $120.99, Selling: $120.99):
  - Selling Price: `$120.99`
  - Strikethrough, badge, and savings text are completely hidden.
- **PREMIUM Item** (MRP: $120.99, Selling: $125.49 / MRP: $0.99, Selling: $1.20):
  - Selling Price: `$125.49` / `$1.20`
  - Strikethrough, badge, and savings text are completely hidden.
  - **No negative savings (`Save -$0.21`) or negative percentages (`-21% OFF`) ever appear.**

---

### 6. Cart & Order Economics Verification

#### Mandatory Mixed Cart Scenario:
- **Item A** (Discount): MRP $120.99, Selling $105.49 &rarr; Item Savings: **$15.50**
- **Item B** (Premium): MRP $0.99, Selling $1.20 &rarr; Item Savings: **$0.00**
- **Cart Calculations**:
  - `Subtotal`: $105.49 + $1.20 = **$106.69**
  - `Total Discount`: **$15.50** (NOT $15.29, NOT negative)
  - `Grand Total`: **$106.69** (or + delivery charges if applicable)

Per-item savings isolation guarantees that premium items do not offset or dilute customer savings on discounted items.

---

### 7. Automated Test Results

#### 1. Three-State Pricing Suite (`server/test/pricing.test.js`):
```
TAP version 13
# Subtest: Phase 4A.1: Three-State Pricing Model Tests
    # Subtest: 1. Centralized getPricingState Cases
        ok 1 - Case 1 (Discount): MRP 120.99, Selling 105.49 -> state="discount", savings=15.50, discountPercent=13
        ok 2 - Case 2 (Equal): MRP 120.99, Selling 120.99 -> state="equal", savings=0, discountPercent=0
        ok 3 - Case 3 (Premium): MRP 120.99, Selling 125.49 -> state="premium", savings=0, discountPercent=0
        ok 4 - Case 4 (Cents Premium): MRP 0.99, Selling 1.20 -> state="premium", savings=0, discountPercent=0
        ok 5 - Case 5 (Cents Discount): MRP 1.00, Selling 0.99 -> state="discount", savings=0.01, discountPercent=1
        ok 6 - Case 6 (Cents Equal): MRP 1.00, Selling 1.00 -> state="equal", savings=0, discountPercent=0
    # Subtest: 2. Mandatory Mixed Cart Calculation Test
        ok 1 - Mixed Cart: Product A ($120.99 MRP / $105.49 Selling) + Product B ($0.99 MRP / $1.20 Selling)
    # Subtest: 3. Critical Negative-Discount Protection
        ok 1 - Never produces negative savings or negative discount strings on premium items
    # Subtest: 4. Zod Schema Product Validation (Removal of Ceiling)
        ok 1 - accepts product when sellingPrice > mrp (Premium pricing)
        ok 2 - accepts product when sellingPrice is 1.20 and mrp is 0.99
        ok 3 - accepts product when sellingPrice equals mrp
        ok 4 - accepts product when sellingPrice is below mrp
        ok 5 - updateProductSchema accepts sellingPrice > mrp
        ok 6 - still rejects product with negative prices
        ok 7 - still rejects product with 3 decimal places (e.g. 105.499)
# tests 15 (15 passed, 0 failed)
```

#### 2. Phase 4A Currency Suite (`server/test/currency.test.js`):
```
# tests 22 (22 passed, 0 failed)
```

#### 3. Phase 4B Search Suite Regression (`server/test/search.test.js`):
```
# tests 20 (20 passed, 0 failed)
# 5,000 Products Benchmark: Index construction 20.51 ms, Query latency 23.16 ms
```

#### 4. Frontend Lint & Production Build:
- `oxlint`: 0 errors
- `vite build`: Succeeded in 17.42s with all chunks resolved.

---

### 8. Scope Boundaries (Non-Goals)

As specified in the implementation constraints:
- **Regional Pricing**: Not implemented (out of scope).
- **Customer-Specific / Tiered Pricing**: Not implemented (out of scope).
- **Negotiated Pricing / Price-Request Workflow**: Not implemented (out of scope).
- **Database Migrations**: No mass rewriting of existing orders or historical records was performed.

---

### 9. Conclusion

Phase 4A.1 has achieved complete alignment with wholesale business requirements while maintaining zero regressions across monetary calculations, search capabilities, customer privacy, and user interface aesthetics.

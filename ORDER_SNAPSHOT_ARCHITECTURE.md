# Universal Wholesale — Order Snapshot Architecture

## 1. Architectural Overview & Motivation

In enterprise B2B e-commerce, **Orders are immutable legal and financial contracts**.

Once a customer completes checkout, the contents, prices, discounts, quantities, descriptions, and media associated with that order must remain permanent and historically accurate forever.

### The Anti-Pattern (Relational-Only Reference)
```
Order -> items: [{ product: ObjectId("123"), quantity: 2 }]
```
**Problems with Relational-Only Reference**:
- If the store owner edits the product name or brand later, historical order receipts change retroactively.
- If product price or MRP changes next month, historical accounting and invoices display incorrect unit economics.
- If a product is discontinued or deleted from the database, the order crashes or displays `undefined` for product names, images, and links (`/products/undefined`).

---

## 2. The Immutable Order Snapshot Model

Universal Wholesale enforces an **Immutable Order Snapshot Model** in MongoDB Atlas:

```mermaid
graph TD
    A[Checkout Submission] --> B[Order Creation Controller]
    B --> C[Fetch Active Product & Category Snapshot]
    C --> D[Embed Complete Snapshot in order.items array]
    D --> E[Order Document in MongoDB]
    E --> F[Historical Orders View]
    E --> G[Order Detail View]
    E --> H[Printable Tax Invoice]
    E --> I[Admin Order Management]
```

### Snapshot Schema Structure (`orderItemSchema`)
Every item inside `order.items[]` permanently encapsulates:

```json
{
  "product": "68b209d784a9190d6350c33a",
  "productId": "68b209d784a9190d6350c33a",
  "name": "Banana Robusta",
  "brand": "Fresho",
  "category": "Fruits",
  "sku": "FRU-BAN-001",
  "weight": "1 kg",
  "packSize": "1 kg",
  "unit": "1 kg",
  "image": "https://res.cloudinary.com/guamywwt/image/upload/v1786934256/products/prod_fru_ban_001.jpg",
  "imageUrl": "https://res.cloudinary.com/guamywwt/image/upload/v1786934256/products/prod_fru_ban_001.jpg",
  "thumbnailUrl": "https://res.cloudinary.com/guamywwt/image/upload/v1786934256/products/prod_fru_ban_001.jpg",
  "quantity": 2,
  "orderedQuantity": 2,
  "mrp": 60,
  "sellingPrice": 45,
  "price": 45,
  "discount": 25,
  "discountPercentage": 25,
  "subtotal": 90,
  "productStatusAtPurchase": "active"
}
```

---

## 3. Product Routing & Navigation Architecture

### ID Resolution Hierarchy
When rendering product links on Order Detail, Order Cards, and Order Success pages:
1. **Populated Object**: `item.product?._id || item.product?.id`
2. **String ObjectId**: `typeof item.product === 'string' && item.product.length === 24 ? item.product : null`
3. **Snapshot Product ID**: `item.productId`

### Graceful Fallback Strategy
```
Valid productId  -->  <Link to={`/products/${productId}`}> (Active link)
Missing / Null   -->  <div className="order-item__image"> + <span className="order-item__title"> (Archived)
```
- **Zero broken links**: Prevents any attempt to navigate to `/products/undefined` or `/products/null`.

---

## 4. Product Image Resolution Architecture

Each ordered item resolves its image in the following deterministic sequence:
1. **Snapshot Image**: `item.imageUrl || item.image || item.thumbnailUrl` (Direct Cloudinary CDN URL saved at checkout).
2. **Populated Product Image**: `item.product?.images?.[0] || item.product?.image`.
3. **Keyword / Category Fallback**: `getProductImage(item)` (Ensures each unique item uses its own distinct image rather than a single global default).

---

## 5. Historical Data Integrity Guarantees

| Live Product Lifecycle Event | Order System Behavior |
|---|---|
| **Product Renamed** | Order maintains original name at time of purchase. |
| **Product Repriced / MRP Changed** | Order maintains exact unit price and subtotal at time of purchase. |
| **Product Image Replaced** | Order maintains snapshot image from purchase date. |
| **Product Category Changed** | Order maintains original category taxonomy. |
| **Product Soft / Hard Deleted** | Order renders complete item snapshot without crashing or breaking routes. |
| **Stock Count Changed** | Historical order records remain completely unaffected. |

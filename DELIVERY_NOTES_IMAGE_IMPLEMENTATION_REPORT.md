# Delivery Notes Reference Image Implementation Report

## 1. Objective
Add an optional "Delivery Notes Reference Image" attachment feature to the customer checkout page and display it in the Admin Order Detail page alongside delivery notes, with full Cloudinary storage, rollback safety, and responsive lightbox preview.

---

## 2. Architecture Inspected
- **Frontend Stack**: React 19 + Vite 8, React Query (@tanstack/react-query), Zustand, React Hook Form, Framer Motion, Vanilla CSS design system.
- **Backend Stack**: Node.js ESM + Express 4, Mongoose 8 (MongoDB), Zod 3, Cloudinary SDK v2.
- **Checkout Submission Flow**: `CheckoutPage.jsx` collects form state and dispatches order payload via `useCreateOrder()` mutation -> `ordersApi.create(payload)` -> `POST /api/orders` -> `order.controller.js:createOrder`.
- **Order Model**: `Order.js` containing `shippingAddress.deliveryNotes`, now extended with nullable `deliveryImageUrl` and `deliveryImagePublicId`.
- **Admin UI**: `AdminOrderDetailPage.jsx` renders `OrderAddressCard.jsx` displaying shipping address details and delivery notes.

---

## 3. Files Changed
1. `server/src/models/Order.js` — Added nullable `deliveryImageUrl` and `deliveryImagePublicId` fields with default `null`.
2. `server/src/services/cloudinary.service.js` — Added `uploadDeliveryReferenceImage` and `deleteDeliveryReferenceImage` helpers.
3. `server/src/validators/order.validator.js` — Added `validateDeliveryImage` helper and `deliveryImage` Zod validation in `createOrderSchema`.
4. `server/src/controllers/order.controller.js` — Integrated optional Cloudinary upload, error handling, and rollback cleanup in `createOrder`.
5. `server/src/app.js` — Adjusted JSON body limit to `10mb` to safely transport valid <= 5MB base64 images without 413 errors.
6. `server/test/delivery_image.test.js` (NEW) — Added automated test suite for validation, schemas, and Cloudinary error handling.
7. `client/src/pages/CheckoutPage.jsx` — Implemented ChatGPT-style attachment preview, file validation, file size formatting, remove/replace actions, and payload attachment.
8. `client/src/styles/pages/checkout.css` — Added styles for trigger button, compact preview card, thumbnail, and action buttons.
9. `client/src/components/admin/orders/OrderAddressCard.jsx` — Added reference image thumbnail container and responsive lightbox modal with keyboard navigation.
10. `client/src/styles/admin.css` — Added styling for admin reference image thumbnail, hover overlay, and lightbox image display.
11. `client/src/pages/OrderDetailPage.jsx` — Displayed reference image thumbnail and full-view modal on customer-facing order detail page.

---

## 4. Database Changes
- Added nullable fields to `orderSchema`:
  - `deliveryImageUrl`: `{ type: String, default: null }`
  - `deliveryImagePublicId`: `{ type: String, default: null }`
- **Backward Compatibility**: 100% compatible. Existing orders without these fields default to `null` and continue to load without issues. No database backfill or migration required.

---

## 5. Cloudinary Implementation
- Upload Folder: `orders/delivery-references`
- Public ID generation: `deliv_${orderIdentifier}_${Date.now()}_${randomSuffix}` (sanitized and unique).
- Returns: `{ secure_url, public_id }`
- Rollback Method: `deleteDeliveryReferenceImage(publicId)` securely destroys orphaned assets on Cloudinary if order persistence fails.
- Secrets Safety: Cloudinary credentials remain strictly server-side in `server/src/config/env.js`.

---

## 6. Upload Flow
1. Customer selects image file in checkout.
2. Client validates file type (JPEG, PNG, WEBP) and size (<= 5 MB).
3. Browser creates instant local-only preview using `URL.createObjectURL(file)` without making any network requests.
4. On clicking "Place Wholesale Order", the file is encoded as a base64 data URI in `deliveryImage`.
5. Server validates image MIME type and decoded byte size (<= 5 MB).
6. Server uploads image to Cloudinary under `orders/delivery-references`.
7. Server stores `secure_url` and `public_id` in MongoDB Order record.
8. If order creation fails after image upload, automatic cleanup attempts to delete the Cloudinary asset.

---

## 7. Preview Behavior
- Compact ChatGPT-style attachment card:
  - Left: 52x52px thumbnail image.
  - Center: Truncated filename and human-readable file size (e.g., `2.4 MB`, `350 KB`).
  - Right: Replace button and Remove button (`X`).
- Removing the image immediately revokes the object URL and clears attachment state without affecting delivery notes, address, payment, or cart state.

---

## 8. Admin Lightbox Behavior
- Admin Order Detail displays a clean "Reference Image" section under Delivery Notes.
- Thumbnail preview with hover overlay and zoom icon.
- Clicking thumbnail opens an accessible modal/lightbox:
  - Darkened backdrop (`rgba(15, 23, 42, 0.55)` with blur).
  - Centered image maintaining aspect ratio (`object-fit: contain`).
  - Keyboard accessible with Escape key and focus trap.
  - "Open in new tab" link for full-size inspection.

---

## 9. Security & Validation
- **MIME Whitelist**: `image/jpeg`, `image/jpg`, `image/png`, `image/webp`. Rejected: PDF, SVG, text, HTML, executables, unknown MIME types.
- **Strict Size Limit**: Maximum actual image size 5 MB (`5 * 1024 * 1024` bytes) enforced on both client and server.
- **Server Authority**: Server calculates decoded byte size from base64 data and does not trust client-supplied metadata or public IDs.
- **Zero Secret Leakage**: No Cloudinary API secrets are exposed to client code.

---

## 10. Error Handling
- **Invalid Type**: "Please upload a JPG, PNG, or WEBP image."
- **Oversized Image**: "Image size must be 5 MB or smaller."
- **Upload Failure**: "We couldn't upload the reference image. Please try again." (Order is not silently created without image).
- **Rollback on Error**: `deleteDeliveryReferenceImage` safely executed on order creation errors.

---

## 11. Backward Compatibility
- Existing orders render smoothly in both Admin and Customer views.
- If `deliveryImageUrl` is absent or `null`, no broken image UI or unnecessary empty blocks are rendered.

---

## 12. Verification Results
- **Backend Tests**: `node --test test/*.test.js`
  - Result: 77 tests pass, 23 suites pass, 0 fail.
- **Frontend Lint**: `npm run lint` (`oxlint`)
  - Result: 0 errors, 3 pre-existing non-blocking warnings.
- **Frontend Build**: `npm run build` (`vite build`)
  - Result: Built in 15.08s without errors.
- **Git Check**: `git diff --check`
  - Result: Passed with zero errors.

---

## 13. Status
**COMPLETE**

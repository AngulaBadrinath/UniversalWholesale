# REST API Reference Documentation

Base Production URL: `https://universalwholesale.onrender.com/api`

---

## 🔒 Authentication Endpoints (`/api/auth`)

### 1. Register New User
- **HTTP Method**: `POST`
- **Endpoint**: `/api/auth/register`
- **Authentication**: None
- **Request Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "Password123!",
    "phone": "+919876543210"
  }
  ```
- **Response** (HTTP 201 Created):
  ```json
  {
    "success": true,
    "data": {
      "user": { "_id": "60d5ec...", "name": "Jane Doe", "email": "jane@example.com", "role": "customer" },
      "accessToken": "eyJhbGci...",
      "refreshToken": "eyJhbGci..."
    }
  }
  ```

### 2. User Login
- **HTTP Method**: `POST`
- **Endpoint**: `/api/auth/login`
- **Request Body**:
  ```json
  { "email": "jane@example.com", "password": "Password123!" }
  ```
- **Response** (HTTP 200 OK): Contains `user`, `accessToken`, `refreshToken`.

### 3. Refresh Access Token
- **HTTP Method**: `POST`
- **Endpoint**: `/api/auth/refresh`
- **Request Body**: `{ "refreshToken": "eyJhbGci..." }`
- **Response** (HTTP 200 OK): Returns new `accessToken` and `refreshToken`.

### 4. Fetch Current User (`/me`)
- **HTTP Method**: `GET`
- **Endpoint**: `/api/auth/me`
- **Authentication**: Bearer Token
- **Response**: Returns active authenticated user object.

---

## 🛒 Products Endpoints (`/api/products`)

### 1. List Catalog Products
- **HTTP Method**: `GET`
- **Endpoint**: `/api/products`
- **Query Parameters**: `category`, `search`, `page`, `limit`, `sort`
- **Response** (HTTP 200 OK):
  ```json
  {
    "success": true,
    "data": {
      "products": [...],
      "pagination": { "total": 45, "page": 1, "pages": 5 }
    }
  }
  ```

### 2. Get Product By ID / Slug
- **HTTP Method**: `GET`
- **Endpoint**: `/api/products/:id` or `/api/products/slug/:slug`
- **Response**: Itemized product object.

---

## 📦 Categories Endpoints (`/api/categories`)

### List Categories
- **HTTP Method**: `GET`
- **Endpoint**: `/api/categories`
- **Response**: Array of category objects (`_id`, `name`, `slug`, `image`).

---

## 📋 Orders Endpoints (`/api/orders`)

### 1. Create New Order
- **HTTP Method**: `POST`
- **Endpoint**: `/api/orders`
- **Authentication**: Bearer Token
- **Request Body**:
  ```json
  {
    "items": [{ "product": "60d...", "quantity": 2, "price": 15.99 }],
    "shippingAddress": { "street": "123 Main St", "city": "Mumbai", "postalCode": "400001" },
    "paymentMethod": "COD"
  }
  ```

### 2. List Customer Orders
- **HTTP Method**: `GET`
- **Endpoint**: `/api/orders`
- **Authentication**: Bearer Token

---

## 🛡️ Admin Endpoints (`/api/admin`)

- `GET /api/admin/dashboard`: Returns store performance stats.
- `GET/POST/PUT/DELETE /api/admin/products`: Manage product catalog.
- `GET/POST/PUT/DELETE /api/admin/categories`: Manage categories.
- `GET/PUT /api/admin/orders`: List and update order fulfillment statuses.
- `GET/PUT /api/admin/customers`: Manage customer accounts.
- `GET /api/admin/inventory/alerts`: Retrieve low-stock alerts.

# System Architecture & Flow Specifications

This document outlines the system architecture, component relationships, data flow, and authentication lifecycle of the **Universal Wholesale** application.

---

## 🏗️ End-to-End System Flow Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Customer as 👤 Customer Browser
    participant Vercel as ⚡ Vercel (Frontend React SPA)
    participant Axios as 🚀 Centralized Axios Client
    participant Render as 🖥️ Render (Express Node.js)
    participant Auth as 🔒 Auth Middleware
    participant Mongo as 🍃 MongoDB Atlas DB

    Customer->>Vercel: Loads https://universal-wholesale-mu.vercel.app
    Vercel-->>Customer: Returns HTML / JS Bundle
    Customer->>Axios: Triggers Action (e.g. Add to Cart / Checkout)
    Axios->>Render: REST API Call (https://universalwholesale.onrender.com/api/orders)
    Render->>Auth: Validates Bearer JWT Token
    Auth-->>Render: Token Validated (req.user attached)
    Render->>Mongo: Mongoose Order.create()
    Mongo-->>Render: Returns Saved Order Document
    Render-->>Axios: HTTP 201 Created (JSON Response)
    Axios-->>Customer: Updates UI / React Query Cache
```

---

## 🔒 JWT Token Refresh Lifecycle Flow

```mermaid
sequenceDiagram
    autonumber
    participant Client as 📱 React Client (apiClient)
    participant Interceptor as 🛡️ Response Interceptor
    participant Server as 🖥️ Express Server (/api/auth/refresh)
    participant Storage as 💾 Token Storage

    Client->>Server: API Request with Expired Access Token
    Server-->>Interceptor: HTTP 401 Unauthorized
    Interceptor->>Storage: Retrieves Refresh Token
    Interceptor->>Server: POST /api/auth/refresh { refreshToken }
    Server-->>Interceptor: HTTP 200 OK { newAccessToken, newRefreshToken }
    Interceptor->>Storage: Updates Tokens
    Interceptor->>Client: Retries Original Request with New Bearer Token
```

---

## 🧱 Component Layer Stack

1. **Presentation Layer (`client/src/pages/`, `components/`)**: React 19 functional components utilizing Tailwind-styled CSS tokens.
2. **State & Cache Layer (`client/src/stores/`, `hooks/`)**: Zustand stores for cart/user state and TanStack React Query for async server cache.
3. **HTTP Infrastructure Layer (`client/src/services/api/`)**: Centralized `apiClient` with base URL `/api` resolution and request/response interceptors.
4. **Server Router Layer (`server/src/routes/`, `app.js`)**: Express routes with CORS allowlist, rate limiters, and health checks.
5. **Data Persistence Layer (`server/src/models/`, `config/db.js`)**: Mongoose schemas enforcing constraints on MongoDB Atlas collections.

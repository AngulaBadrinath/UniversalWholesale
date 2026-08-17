# Security Policy & Implementation Overview

Security is a fundamental design pillar of the **Universal Wholesale** application architecture. This document outlines security practices, data protection mechanisms, and reporting guidelines.

---

## 🔒 Security Implementations

### 1. Password Hashing & Encryption
- All user passwords are encrypted prior to storage using **bcryptjs** with a salt factor of 10. Plaintext passwords are never stored or logged.

### 2. JWT Authentication & Bearer Tokens
- Sessions use signed **JSON Web Tokens (JWT)**.
- Access tokens expire after 15 minutes (`JWT_EXPIRES_IN=15m`).
- Refresh tokens are safely verified and renewed via `/api/auth/refresh`.

### 3. HTTP Security Headers & Helmet
- Express server incorporates **Helmet.js** to set security headers:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Strict-Transport-Security` (HSTS)

### 4. CORS Allowlist Restrictions
- CORS is strictly configured in `server/src/app.js` with an explicit origin allowlist. Wildcard `*` origins are rejected when credentials are enabled.

### 5. API Rate Limiting
- Production rate limiting is enforced via `express-rate-limit` to defend against brute-force authentication attacks and Denial of Service (DoS):
  - General API Limiter: 100 requests per 15 minutes.
  - Auth Limiter: 10 attempts per 15 minutes.

### 6. Input Validation & Schema Enforcement
- Frontend inputs are validated with **Zod** and **React Hook Form**.
- Server inputs are validated against Mongoose schema definitions to prevent query injection attacks.

---

## 🚨 Reporting Security Vulnerabilities

If you discover a security vulnerability, please send a private report to:
- **Security Contact**: `universalwholesale2026@gmail.com`
- Do not publicly disclose security vulnerabilities until a patch has been issued.

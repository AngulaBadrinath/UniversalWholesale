# Universal Wholesale — Enterprise E-Commerce Platform

![Universal Wholesale Banner](https://img.shields.io/badge/Universal-Wholesale-2e7d32?style=for-the-badge&logo=shoppingbag&logoColor=white)
![Build Status](https://img.shields.io/badge/Build-Passing-brightgreen?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)
![Node Version](https://img.shields.io/badge/Node.js-%3E%3D20.x-green?style=for-the-badge&logo=node.js)
![React Version](https://img.shields.io/badge/React-19.x-61dafb?style=for-the-badge&logo=react)
![Express Version](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47a248?style=for-the-badge&logo=mongodb)
![Deployment Vercel](https://img.shields.io/badge/Vercel-Frontend-000000?style=for-the-badge&logo=vercel)
![Deployment Render](https://img.shields.io/badge/Render-Backend-46e3b7?style=for-the-badge&logo=render)

Universal Wholesale is a full-stack, enterprise-grade B2B/B2C e-commerce platform built using React 19, Vite, Express, MongoDB Atlas, and Firebase Authentication. It features a high-performance customer storefront, complete order lifecycle management, responsive shopping carts, and a rich real-time administration dashboard.

---

## 📋 Table of Contents
- [Live Applications](#-live-applications)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Repository Structure](#-repository-structure)
- [Quick Start & Local Development](#-quick-start--local-development)
- [Environment Configuration](#-environment-configuration)
- [API & Authentication Overview](#-api--authentication-overview)
- [Deployment Guide](#-deployment-guide)
- [Documentation Index](#-documentation-index)
- [License](#-license)

---

## 🌐 Live Applications

| Platform | Deployment Target | Live Production URL | Health Check Endpoint |
|---|---|---|---|
| **Frontend Storefront & Admin** | Vercel | [https://universal-wholesale-mu.vercel.app](https://universal-wholesale-mu.vercel.app) | N/A |
| **Backend REST API Server** | Render | [https://universalwholesale.onrender.com](https://universalwholesale.onrender.com) | [`GET /health`](https://universalwholesale.onrender.com/health) |

---

## ✨ Key Features

### 🛒 Customer Storefront
- **Dynamic Catalog Browsing**: Category filtering, instant search, product pagination, and high-resolution asset mapping.
- **Cart & Checkout**: Instant client-side cart synchronization with live quantity recalculation, price formatting, and cash-on-delivery checkout workflow.
- **Order Tracking**: Comprehensive order status lifecycle (`Pending`, `Confirmed`, `Processing`, `Shipped`, `Delivered`, `Cancelled`) with detailed itemized breakdown and printable order summaries.
- **Profile & Addresses**: Saved shipping addresses, customer contact info management, and order history tracking.

### 🛡️ Real-Time Admin Portal
- **Business Performance Analytics**: Total sales revenue metrics, pending order counters, customer growth stats, and low-stock inventory alerts.
- **Product Management**: Full CRUD operations for catalog products including price tiers, stock counts, categories, and images.
- **Category Management**: Create, edit, and reorganize store categories with custom slugs.
- **Order Management**: Transition order fulfillment statuses with custom notes and filter orders by customer or status.
- **Customer Directory**: View customer profiles, toggle account active status, and issue admin-managed password resets.

---

## 🏗️ System Architecture

```mermaid
graph TD
    User["🌐 Customer / Admin Browser"] -->|HTTPS Requests| Vercel["⚡ Vercel (Frontend Static Assets)"]
    User -->|API Requests| Axios["🚀 Centralized Axios Client"]
    Axios -->|HTTPS / REST API| Render["🖥️ Render (Express Node.js Server)"]
    Render -->|Auth Validation| Firebase["🔥 Firebase Auth"]
    Render -->|Mongoose ORM| Mongo["🍃 MongoDB Atlas Database"]
    Render -->|Asset Hosting| Cloudinary["☁️ Cloudinary (Optional Media)"]
```

---

## 🛠️ Tech Stack

| Tier | Technologies |
|---|---|
| **Frontend Core** | React 19, Vite 8, React Router DOM 7, TanStack React Query 5 |
| **State & Forms** | Zustand 5, React Hook Form, Zod 4 |
| **Styling & Icons** | Vanilla CSS Tokens, Tabler Core, Tabler Icons, Lucide React, Framer Motion |
| **Backend Core** | Node.js 20+, Express 4, Mongoose 8, Cookie Parser |
| **Database & Auth** | MongoDB Atlas, JWT (JsonWebToken), Firebase JS SDK 12 |
| **Infrastructure** | Vercel (Frontend SPA), Render (Backend Web Service), pnpm |

---

## 📁 Repository Structure

```
UniversalWholesale-Demo/
├── client/                     # Frontend Vite + React SPA
│   ├── public/                 # Static assets & webmanifest
│   ├── src/
│   │   ├── admin/              # Admin-specific stores & components
│   │   ├── app/                # Application providers & initializers
│   │   ├── components/         # Reusable UI components (Buttons, Modals, Cards)
│   │   ├── config/             # Zod environment validator (env.js)
│   │   ├── contexts/           # React context providers (AuthContext)
│   │   ├── firebase/           # Firebase SDK initialization
│   │   ├── hooks/              # Custom React hooks (useProducts, useOrders, etc.)
│   │   ├── pages/              # Page views (Storefront & Admin)
│   │   ├── routes/             # App routing definitions & ProtectedRoute guards
│   │   ├── services/           # Centralized API client (apiClient & authApi)
│   │   ├── stores/             # Zustand global state stores (cart, auth, settings)
│   │   ├── styles/             # Modular CSS stylesheets & design tokens
│   │   └── utils/              # Helper functions & price formatters
│   ├── package.json
│   ├── vercel.json             # Vercel SPA routing rewrite config
│   └── vite.config.js          # Vite build options & development proxy
├── server/                     # Backend Express REST API
│   ├── src/
│   │   ├── config/             # DB & environment config (db.js, env.js)
│   │   ├── controllers/        # Request handlers (auth, products, orders, etc.)
│   │   ├── middleware/         # Auth verification, error handling, rate limiting
│   │   ├── models/             # Mongoose schemas (User, Product, Order, Category)
│   │   ├── routes/             # Express API endpoint definitions
│   │   ├── app.js              # Express app setup, CORS, health checks
│   │   └── index.js            # Server entry point & DB listener
│   └── package.json
├── .gitignore
├── pnpm-workspace.yaml
└── README.md
```

---

## 🚀 Quick Start & Local Development

### Prerequisites
- **Node.js**: `v20.x` or `v22.x` (LTS)
- **Package Manager**: `pnpm` (`npm install -g pnpm`)
- **MongoDB**: Active MongoDB Atlas connection URI or local MongoDB instance

### 1. Clone & Install
```bash
git clone https://github.com/AngulaBadrinath/UniversalWholesale.git
cd UniversalWholesale-Demo
```

### 2. Configure Environment Variables
Copy `.env.example` files in both `client/` and `server/` directories:
```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

### 3. Run Development Servers
- **Backend Express Server**:
  ```bash
  cd server
  pnpm install
  pnpm dev
  ```
  *Server runs on `http://localhost:5000`.*

- **Frontend Vite Client**:
  ```bash
  cd client
  pnpm install
  pnpm dev
  ```
  *Client runs on `http://localhost:5173` with proxy forwarding `/api` to `localhost:5000`.*

---

## 🔒 Environment Configuration

### Frontend (`client/.env`)
```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=Universal Wholesale
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=universal-wholesale.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=universal-wholesale
VITE_FIREBASE_STORAGE_BUCKET=universal-wholesale.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef
```

### Backend (`server/.env`)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/universal_wholesale
JWT_SECRET=your-secure-jwt-secret
CLIENT_URL=http://localhost:5173,https://universal-wholesale-mu.vercel.app
```

---

## 📚 Documentation Index

For detailed technical and operational guides, inspect the documentation files:

1. [**Client Handoff Guide (`CLIENT_HANDOFF.md`)**](file:///c:/Users/Badri/Documents/UniversalWholesale-Demo/CLIENT_HANDOFF.md) — Non-technical operational guide for shop owners.
2. [**Developer Handoff Guide (`DEVELOPER_HANDOFF.md`)**](file:///c:/Users/Badri/Documents/UniversalWholesale-Demo/DEVELOPER_HANDOFF.md) — Deep technical guide for future maintainers.
3. [**Deployment Guide (`DEPLOYMENT.md`)**](file:///c:/Users/Badri/Documents/UniversalWholesale-Demo/DEPLOYMENT.md) — Production setup for Vercel, Render, and MongoDB Atlas.
4. [**Environment Variables (`ENVIRONMENT_VARIABLES.md`)**](file:///c:/Users/Badri/Documents/UniversalWholesale-Demo/ENVIRONMENT_VARIABLES.md) — Comprehensive variable reference.
5. [**API Reference (`API_REFERENCE.md`)**](file:///c:/Users/Badri/Documents/UniversalWholesale-Demo/API_REFERENCE.md) — Detailed REST API documentation.
6. [**Project Architecture (`PROJECT_ARCHITECTURE.md`)**](file:///c:/Users/Badri/Documents/UniversalWholesale-Demo/PROJECT_ARCHITECTURE.md) — System flow, sequence diagrams, and JWT lifecycle.
7. [**Troubleshooting Guide (`TROUBLESHOOTING.md`)**](file:///c:/Users/Badri/Documents/UniversalWholesale-Demo/TROUBLESHOOTING.md) — Solutions for common runtime errors.
8. [**Security Policy (`SECURITY.md`)**](file:///c:/Users/Badri/Documents/UniversalWholesale-Demo/SECURITY.md) — CORS, rate limiting, and authentication security.
9. [**Changelog (`CHANGELOG.md`)**](file:///c:/Users/Badri/Documents/UniversalWholesale-Demo/CHANGELOG.md) — Version release history.
10. [**Contributing Guidelines (`CONTRIBUTING.md`)**](file:///c:/Users/Badri/Documents/UniversalWholesale-Demo/CONTRIBUTING.md) — Development conventions and pull request workflow.
11. [**License (`LICENSE.md`)**](file:///c:/Users/Badri/Documents/UniversalWholesale-Demo/LICENSE.md) — MIT Open Source License.

---

## 📄 License
This project is licensed under the MIT License — see the [LICENSE.md](file:///c:/Users/Badri/Documents/UniversalWholesale-Demo/LICENSE.md) file for details.

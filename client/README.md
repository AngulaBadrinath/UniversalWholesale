# Mini Grocery — Frontend

A Blinkit / Zepto inspired grocery delivery platform. This is the **customer + admin + delivery** single-app frontend built with React 19, Vite, Tailwind CSS, and a modern data-fetching stack.

## Tech Stack

- **React 19** + **Vite 8** (Rolldown)
- **Tailwind CSS 3** with a centralized design-token system
- **React Router 7** — multi-role route groups with lazy loading
- **TanStack Query 5** — server state only
- **Zustand 5** — client/UI state only
- **Axios** — shared API client with interceptors
- **Framer Motion** — animations
- **React Hook Form + Zod** — form validation
- **React Hot Toast** — notifications
- **React Icons** — iconography

## Getting Started

```bash
npm install
npm run dev        # start dev server
npm run build      # production build
npm run lint       # oxlint
npm run preview    # preview production build
```

## Environment Variables

Copy `.env.example` to `.env` and fill in values. Never commit `.env`.

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API base URL | `/api/v1` |
| `VITE_APP_NAME` | Application display name | `Mini Grocery` |
| `VITE_ENABLE_MOCKS` | Enable mock API responses | `false` |

## Architecture

Feature-first, single-app with role-based route groups.

```
src/
├── app/providers/     # QueryClient, theme sync, auth session handler
├── components/
│   ├── feedback/      # Error boundary
│   ├── layout/        # Header, Footer, MobileNavigation
│   └── ui/            # Atomic reusable component library
├── config/            # Zod-validated environment config
├── constants/         # Role constants
├── data/              # Static navigation data
├── hooks/             # Server-state hooks (TanStack Query) + UI hooks
├── layouts/           # AppLayout, AdminLayout, DeliveryLayout, AuthLayout
├── pages/             # Route-level page components
├── routes/            # Route definitions + RequireRole guard
├── services/
│   ├── api/           # Axios instance, interceptors, modular API modules
│   └── tokenStorage.js
└── stores/            # Zustand stores (app UI, auth)
```

## Route Groups

| Group | Layout | Guard | Paths |
|-------|--------|-------|-------|
| Customer | `AppLayout` | — | `/`, `/cart`, `/wishlist`, `/account`, `/offers`, `/help` |
| Auth | `AuthLayout` | — | `/login`, `/signup` |
| Admin | `AdminLayout` | `RequireRole` (admin) | `/admin` |
| Delivery | `DeliveryLayout` | `RequireRole` (delivery) | `/delivery` |

All pages are lazy-loaded with Suspense fallbacks.

## State Management

- **TanStack Query** — all server state (products, cart, orders, etc.) via hooks in `src/hooks/`
- **Zustand** — client state only (`useAppStore` for theme/menu, `useAuthStore` for session)

## API Layer

Every request goes through the shared Axios instance (`src/services/api/axios.js`). Interceptors attach the JWT and normalize errors. Modular API modules:

- `auth.api.js`, `products.api.js`, `cart.api.js`, `orders.api.js`
- `admin.api.js`, `users.api.js`, `index.js` (barrel)

## Design System

Colors, spacing, typography, radius, and shadows are centralized:

- CSS custom properties in `src/index.css` (`:root` / `:root.dark`)
- Tailwind theme extension in `tailwind.config.js` referencing those tokens
- Dark mode via `.dark` class, applied pre-hydration to avoid flash

## Performance

- Route-level code splitting (lazy + Suspense)
- Vendor chunk splitting via `manualChunks` in `vite.config.js`
- `memo` on heavy list items (ProductCard)
- Lazy image loading

## Accessibility

- Semantic HTML throughout
- ARIA labels on interactive elements
- Focus trap + Escape-to-close on Modal/Drawer
- `role="status"` / `role="alert"` on async states
- Keyboard-navigable mobile menu

## Deployment

Netlify SPA fallback is handled by `public/_redirects` (`/* /index.html 200`).

## Roadmap

- **Phase 3** — Backend foundation (Express, MongoDB, JWT, validation, security)
- **Phase 4** — Authentication (signup, login, refresh token, RBAC)
- **Phase 5** — Customer features (categories, products, search, cart, checkout, orders)
- **Phase 6** — Payments (Razorpay, UPI, COD)
- **Phase 7** — Admin dashboard
- **Phase 8** — Delivery dashboard
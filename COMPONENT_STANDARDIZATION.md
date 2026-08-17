# UI Component Standardization Manual

**Project**: Universal Wholesale  
**Scope**: Design Tokens, Component APIs, and Style Governance  

---

## 🎨 1. Design Token Scale

### Spacing Scale
- `var(--space-1)`: 4px
- `var(--space-2)`: 8px
- `var(--space-3)`: 12px
- `var(--space-4)`: 16px
- `var(--space-5)`: 20px
- `var(--space-6)`: 24px
- `var(--space-8)`: 32px

### Typography Hierarchy
- `H1 / Page Titles`: `2.25rem` (36px), Bold 800, line-height 1.2
- `H2 / Section Titles`: `1.75rem` (28px), Bold 700
- `H3 / Card Titles`: `1.25rem` (20px), Semi-bold 600
- `Body Text`: `1.0rem` (16px), Regular 400
- `Caption / Muted`: `0.85rem` (13.6px), Medium 500

---

## 🧩 2. Core UI Component Specifications

### A. `ProductCard`
- **Media Container**: `aspect-ratio: 1/1; background: #fafafa; padding: 16px;`
- **Title**: `line-clamp: 2; height: 2.8em; font-weight: 700;`
- **Pricing Stack**:
  - `MRP`: Grey strikethrough (`#64748b`)
  - `Selling Price`: Large bold green (`#15803d`, `font-size: 1.3rem`)
  - `Savings Tag`: Green pill (`#dcfce7`, `#166534`)
- **Footer Button**: `width: 100%; height: 44px; margin-top: auto;`

### B. `ProductDetailPage` Price Card
- **Layout**: Stacked vertical column with linear gradient background
- **Top Row**: MRP strikethrough
- **Bottom Row**: Large selling price (`2.2rem`) + dynamic savings badge (`Save $X (Y% OFF)`)
- **Stock Status**: Color-coded pill (`#ecfdf5` green for available, `#fff7ed` orange for low stock)

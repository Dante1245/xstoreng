# XspaceNG - Sell Gift Cards & Crypto, Buy Gadgets

## Overview
XspaceNG is a Nigerian platform where users can sell their gift cards and cryptocurrency for Naira, and purchase quality gadgets. Features secure wallet management, role-based access control (customer, sales_rep, admin), sale submission and approval workflows, a gadget marketplace for browsing and purchasing devices, withdrawal processing, and live exchange rates. Custom domain: XspaceNG.store

## Architecture
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui (dark fintech theme with blue/silver accents)
- **Backend**: Express.js + Drizzle ORM + PostgreSQL
- **Auth**: Replit Auth (OIDC) with session storage in PostgreSQL
- **Styling**: Dark theme by default, Outfit + Space Grotesk fonts

## Key Features
- Sell gift cards and crypto with live NGN conversion
- Gadget marketplace — browse and purchase devices (managed by admin)
- Wallet ledger system (credit/debit transactions, never direct balance edits)
- Withdrawal requests with bank or crypto payout
- Role-based dashboards (customer, sales_rep, admin)
- Exchange rate management by admin
- Sale status workflow: pending → reviewing → verified → approved → completed/rejected
- Chat messaging per sale (polling-based)
- Gadget listings with image gallery, specs, and "Add to Cart"

## Project Structure
```
shared/
  schema.ts          - Drizzle tables + types (re-exports models/auth)
  models/auth.ts     - Users + sessions tables (Replit Auth mandatory)
  routes.ts          - API contract with Zod schemas

server/
  index.ts           - Express server entry
  db.ts              - Database connection (Drizzle + pg)
  storage.ts         - DatabaseStorage class with all CRUD operations
  routes.ts          - API route handlers + seed data
  replit_integrations/auth/ - Replit Auth OIDC integration

client/src/
  pages/             - Auth, Dashboard, Trade (Sell), Wallet, Gadgets, GadgetDetail, Admin
  components/        - DashboardLayout, Sidebar, MobileNav, RateTicker, StatusBadge
  hooks/             - use-auth, use-trades, use-wallet, use-rates, use-chat, use-gadgets
```

## Database Tables
- users (with role column: customer/sales_rep/admin)
- sessions (Replit Auth mandatory)
- trades (gift card and crypto sales)
- wallet_transactions (ledger-based)
- withdrawals
- chat_messages
- audit_logs
- platform_rates (with category: crypto/gift_card)
- gadget_listings (marketplace items with images, specs, features)

## Platform Terminology
- "Sell" — users sell their gift cards and crypto (not "trade")
- "Buy Gadgets" — users purchase gadgets from the marketplace
- Navigation: "Sell Cards/Crypto" and "Buy Gadgets"
- Admin/Sales labels: "Manage Sales", "Active Sales"

## Recent Changes
- 2026-02-22: Rebranded from XexchangeNG to XspaceNG
- 2026-02-22: Updated all copy to reflect sell-focused platform (gift cards, crypto → Naira)
- 2026-02-22: Gadget marketplace for purchasing devices with Add to Cart
- 2026-02-22: Added gadget_listings table with image uploads via multer
- 2026-02-22: Role-based navigation labels updated across Sidebar and MobileNav

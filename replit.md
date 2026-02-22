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
  pages/             - Auth, Dashboard, Trade (Sell), Wallet, Gadgets, GadgetDetail, Admin, Notifications
  components/        - DashboardLayout, Sidebar, MobileNav, RateTicker, StatusBadge
  hooks/             - use-auth, use-trades, use-wallet, use-rates, use-chat, use-gadgets, use-admin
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
- platform_wallets (crypto wallet addresses for receiving trader payments)

## Platform Terminology
- "Sell" — users sell their gift cards and crypto (not "trade")
- "Buy Gadgets" — users purchase gadgets from the marketplace
- Navigation: "Sell Cards/Crypto" and "Buy Gadgets"
- Admin/Sales labels: "Manage Sales", "Active Sales"

## Admin Panel
- Comprehensive tabbed admin dashboard at /admin with: Overview, Sales, Rates, Gadgets, Withdrawals, Users, Crypto Wallets
- Sales tab: view/filter sales, review/approve/reject, approve & pay (credits user wallet)
- Rates tab: inline edit buy/sell rates for all assets
- Gadgets tab: add/edit/delete gadget listings with image upload, pricing, features
- Withdrawals tab: approve/reject/mark paid with bank/crypto details
- Users tab: view all users, change roles, credit wallets
- Crypto Wallets tab: add/edit/delete/toggle platform crypto receive addresses (network, address, label, active status)
- Sales reps only see the Sales tab; admin sees all tabs
- Admin APIs: GET /api/admin/gadgets, PUT /api/gadgets/:id, POST /api/admin/credit-wallet, CRUD /api/admin/platform-wallets
- Public API: GET /api/platform-wallets (returns only active wallets, shown on Trade page for crypto sales)

## Recent Changes
- 2026-02-22: Platform crypto wallet management — admin can add/edit/delete/toggle wallet addresses
- 2026-02-22: Crypto Wallets tab added to admin panel (7th tab)
- 2026-02-22: Trade/Sell page shows platform wallet addresses when selling crypto
- 2026-02-22: platform_wallets table for storing receive addresses (network, address, label, isActive)
- 2026-02-22: Comprehensive admin panel with 7 tabs (Overview, Sales, Rates, Gadgets, Withdrawals, Users, Crypto Wallets)
- 2026-02-22: Admin credit wallet endpoint for paying users directly
- 2026-02-22: Notifications page with activity feed from trades/withdrawals
- 2026-02-22: Notification bell in sidebar for all roles
- 2026-02-22: Rebranded from XexchangeNG to XspaceNG
- 2026-02-22: Updated all copy to reflect sell-focused platform (gift cards, crypto → Naira)
- 2026-02-22: Gadget marketplace for purchasing devices with Add to Cart
- 2026-02-22: Added gadget_listings table with image uploads via multer
- 2026-02-22: Role-based navigation labels updated across Sidebar and MobileNav

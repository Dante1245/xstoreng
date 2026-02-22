# XexchangeNG - Crypto & Gift Card & Gadget Trading Platform

## Overview
Nigeria-based crypto, gift card, and gadget trading platform with NGN as primary currency. Users can trade assets, manage wallets, and withdraw funds. Supports three roles: customer, sales_rep, admin.

## Architecture
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui (dark fintech theme with blue/silver accents)
- **Backend**: Express.js + Drizzle ORM + PostgreSQL
- **Auth**: Replit Auth (OIDC) with session storage in PostgreSQL
- **Styling**: Dark theme by default, Outfit + Space Grotesk fonts

## Key Features
- Trade submission (crypto, gift cards, gadgets) with live NGN conversion
- Wallet ledger system (credit/debit transactions, never direct balance edits)
- Withdrawal requests with bank or crypto payout
- Role-based dashboards (customer, sales_rep, admin)
- Exchange rate management by admin
- Trade status workflow: pending → reviewing → verified → approved → completed/rejected
- Chat messaging per trade (polling-based)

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
  pages/             - Auth, Dashboard, Trade, Wallet, Admin
  components/        - DashboardLayout, Sidebar, MobileNav, RateTicker, StatusBadge
  hooks/             - use-auth, use-trades, use-wallet, use-rates, use-chat
```

## Database Tables
- users (with role column: customer/sales_rep/admin)
- sessions (Replit Auth mandatory)
- trades
- wallet_transactions (ledger-based)
- withdrawals
- chat_messages
- audit_logs
- platform_rates

## Asset Categories
- Crypto: BTC, ETH, USDT
- Gift Cards: Amazon, iTunes, Steam, Google Play
- Gadgets: iPhone, MacBook, iPad, Samsung, AirPods

## Recent Changes
- 2026-02-22: Added gadget category alongside crypto and gift cards
- 2026-02-22: Added role column to users table
- 2026-02-22: Seeded comprehensive platform rates for all categories

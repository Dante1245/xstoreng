# XspaceNG - Sell Gift Cards & Crypto, Buy Gadgets

## Overview
XspaceNG is a Nigerian platform where users can sell their gift cards and cryptocurrency for Naira, and purchase quality gadgets. Features secure wallet management, role-based access control (customer, sales_rep, admin), sale submission and approval workflows, a gadget marketplace for browsing and purchasing devices, withdrawal processing, and live exchange rates. Custom domain: XspaceNG.store

## Architecture
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui (red theme with 3D effects)
- **Backend**: Express.js + Drizzle ORM + PostgreSQL
- **Auth**: Replit Auth (OIDC) with session storage in PostgreSQL
- **Styling**: Red theme (#dc2626), Outfit + Space Grotesk fonts, 3D card/tilt effects
- **Security**: Helmet, rate limiting, HPP, input sanitization, RBAC, session hardening, auto session cleanup
- **Performance**: Lazy-loaded pages, response compression, 2-min query stale time, static asset caching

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
- User profile with photo upload, username, phone, email, nationality
- Email verification via SendGrid (6-digit OTP with 10min expiry)
- Phone verification backend ready (connect Twilio when available)
- Verified badge (blue checkmark) on profile when both email & phone verified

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

server/
  email.ts           - SendGrid email service for verification codes

client/src/
  pages/             - Auth, Dashboard, Trade (Sell), Wallet, Gadgets, GadgetDetail, Admin, Notifications, Profile, History
  components/layout/ - DashboardLayout, Sidebar, MobileNav (user app), AdminLayout, AdminSidebar, AdminMobileNav (admin panel)
  components/        - RateTicker, StatusBadge
  hooks/             - use-auth, use-trades, use-wallet, use-rates, use-chat, use-gadgets, use-admin, use-profile
```

## Database Tables
- users (with role, username, phoneNumber, nationality, profilePhoto, emailVerified, phoneVerified columns)
- verification_codes (userId, type, code, expiresAt, consumed — for email/phone OTP)
- sessions (Replit Auth mandatory)
- trades (gift card and crypto sales)
- wallet_transactions (ledger-based)
- withdrawals
- chat_messages
- audit_logs
- platform_rates (with category: crypto/gift_card)
- gadget_listings (marketplace items with images, specs, features)
- platform_wallets (crypto wallet addresses for receiving trader payments)
- orders (gadget purchases with delivery info, payment status, Paystack integration)

## Platform Terminology
- "Sell" — users sell their gift cards and crypto (not "trade")
- "Buy Gadgets" — users purchase gadgets from the marketplace
- Navigation: "Sell Cards/Crypto" and "Buy Gadgets"
- Admin/Sales labels: "Manage Sales", "Active Sales"

## Admin Panel (Separate Site)
- Admin panel is a fully separate website with its own layout, sidebar, and dark theme (gray-900 sidebar)
- Completely independent from the user-facing app — no shared navigation
- Route-based sections instead of tabs: /admin, /admin/sales, /admin/rates, /admin/gadgets, /admin/withdrawals, /admin/users, /admin/wallets
- Admin layout: AdminLayout + AdminSidebar (dark theme) + AdminMobileNav
- User layout: DashboardLayout + Sidebar (white theme) + MobileNav
- "Back to App" link in admin sidebar returns to user dashboard
- Sales: view/filter sales, review/approve/reject, approve & pay (credits user wallet)
- Rates: inline edit buy/sell rates for all assets
- Gadgets: add/edit/delete gadget listings with image upload, pricing, features
- Withdrawals: approve/reject/mark paid with bank/crypto details
- Users: view all users with profile info, verification badges, expandable details, change roles, credit wallets
- Crypto Wallets: add/edit/delete/toggle platform crypto receive addresses (network, address, label, active status)
- Sales reps only see Overview and Sales sections; admin sees all sections
- Admin APIs: GET /api/admin/gadgets, PUT /api/gadgets/:id, POST /api/admin/credit-wallet, CRUD /api/admin/platform-wallets
- Public API: GET /api/platform-wallets (returns only active wallets, shown on Trade page for crypto sales)

## Performance
- React.lazy() code splitting for all protected pages (reduces initial bundle)
- Response compression (gzip/brotli) via compression middleware
- Static asset caching with 1-year immutable headers
- Auth check with 8s timeout + AbortController for fast failure
- 5-minute stale time on auth queries, 3-minute stale time on data queries
- Auto-refresh on window focus for fresh data
- Optimized query patterns with proper cache invalidation
- Database indexes on all foreign keys and frequently filtered columns (user_id, status, trade_id)
- SQL aggregate queries for wallet balance and admin stats (no in-memory filtering)
- Batch gadget lookups via IN clause in order creation (eliminates N+1 queries)
- React.memo on TiltCard, GadgetCard, RateTicker to prevent unnecessary re-renders
- TiltCard uses requestAnimationFrame + direct DOM manipulation instead of React state
- useMemo for gadget list filtering (search, category, condition)
- Image lazy loading (loading="lazy" + decoding="async") on all list views
- Reduced polling: chat 5s, trades list 30s, trade detail 10s
- CSS blur reduced on landing page blobs (150px→80px) with will-change and contain hints

## Security Hardening
- Helmet.js for HTTP security headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options)
- Rate limiting: 150 req/15min general, 15 req/15min auth, 30 req/15min uploads, 10 req/15min verification, 100 req/15min admin
- Auto session cleanup every 6 hours (expired sessions purged from database)
- HPP (HTTP Parameter Pollution) protection
- Session cookies: httpOnly, secure, sameSite=lax, custom name
- Input sanitization: XSS prevention, HTML tag stripping, script injection blocking
- Positive number validation on all financial amounts (trades, withdrawals, credits, rates)
- Authorization checks on chat messages (only trade owner or admin/sales_rep can access)
- Admin cannot change own role (self-escalation prevention)
- File upload security: MIME type + extension validation, crypto-random filenames, size limits
- Error responses never leak internal details (Zod errors, stack traces)
- Request body size limits (1MB max for JSON/URL-encoded)
- Upload directory served with security headers (nosniff, immutable cache)
- All route params (IDs) validated as positive integers
- Permissions-Policy header restricts camera, microphone, geolocation

## Recent Changes
- 2026-02-25: Full app repolish — fixed wallet cache invalidation keys, ErrorBoundary wrapping, queryClient URL generation, image URL handling, type-safe sidebar badges, Google OAuth error logging, server-side gadget ID validation, removed debug logging
- 2026-02-23: Shopping cart system — Cart context (localStorage), Cart page, Checkout page with delivery form
- 2026-02-23: Three payment methods: wallet balance, Paystack card, Paystack bank transfer
- 2026-02-23: Orders table with server-side price verification (prevents client-side price manipulation)
- 2026-02-23: Orders page with status tracking and Paystack payment verification on redirect
- 2026-02-23: Cart badge in sidebar/MobileNav showing item count
- 2026-02-23: Add to Cart on GadgetDetail with quantity tracking and "View Cart" shortcut
- 2026-02-23: Authorization checks on all order payment endpoints (ownership validation)
- 2026-02-23: Admin order management endpoints (list all, update status)
- 2026-02-22: Admin panel separated into standalone site — own layout, dark sidebar, route-based navigation, removed from user app
- 2026-02-22: Production-ready polish — compression, static caching, 3D cube loader, verification rate limiting, lazy loading, session cleanup
- 2026-02-22: Auth flow hardened — 8s timeout, AbortController, graceful error handling, faster loading
- 2026-02-22: 3D loading animations — rotating cube loader with bouncing dots across all pages
- 2026-02-22: User verification system — email (SendGrid) & phone OTP, verified badge, Profile page
- 2026-02-22: Profile page with photo upload, required fields (username, phone, email, nationality)
- 2026-02-22: verification_codes table for 6-digit OTP with 10min expiry
- 2026-02-22: Sidebar/MobileNav show profile photo + verified badge, "My Profile" link for all roles
- 2026-02-22: Admin Users tab enhanced with profile details, verification badges, expand view
- 2026-02-22: Production polish — real file upload on Trade page, History page, Error Boundary, SEO meta tags
- 2026-02-22: Fixed TypeScript errors (InsertTrade userId omit, bankDetails typing, withdrawal userId removal)
- 2026-02-22: Added /sales/trades route for sales_rep Active Sales link
- 2026-02-22: Trimmed Google Fonts to only Outfit + Space Grotesk (performance)
- 2026-02-22: Comprehensive security hardening (helmet, rate limiting, input sanitization, auth fixes)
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

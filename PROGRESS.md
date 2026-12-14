# Progress & roadmap

Each work session picks up from here. Update it at the end of every session.

## Decisions
- English only at launch (Arabic/RTL later)
- Stack: Next.js storefront + Medusa backend/admin + Postgres
- Payments: Cash on Delivery + Paymob (cards, wallets). Shipping: local courier (TBD), rates per governorate
- **Cost policy: always the free or cheapest plan.** Hosting: one Oracle Cloud Always Free VM (Docker Compose: web + Postgres + Caddy, Medusa later); Cloudflare free; R2 for images; Resend free for email. Vercel is not used because its free plan forbids commercial use.
- Domain: TBD. Until it exists the site runs on http; the dashboard login cookie is non-secure on http and switches to secure automatically when MEDUSA_BACKEND_URL is https.
- Oracle: account `safstore`, region Frankfurt, upgraded to Pay As You Go (still free), budget alert `safe-spend-limit` emails at any spend. Network `saf-vcn` with ports 80/443 open. Server `saf-server` created 2026-12-14 (A1.Flex 2 OCPU / 12 GB, Ubuntu 24.04, AD-2), public IP 130.61.147.186, user `ubuntu`.
- Prices are VAT-inclusive with 14% Egyptian VAT configured. **Confirm with the owner whether SAF is VAT-registered**; if not, set the Egypt tax rate to 0 in the dashboard.
- Shipping fees in the seed are placeholders (60/75/85/100/130 EGP by zone, free from 2,000 EGP). Owner to confirm real courier rates.

## Phase 0 — Waitlist & pipeline ✅ (live)
- [x] pnpm monorepo, Next.js 16 app, brand tokens
- [x] Coming-soon page with waitlist (name, mobile, email) → Postgres
- [x] CI: lint, typecheck, build, Docker build; auto-deploy via `production` branch
- [x] Docker Compose stack, deploy + backup scripts
- [x] Oracle VM created (130.61.147.186)
- [x] Server set up 2026-12-14: site http://130.61.147.186, dashboard /app (owner login tareksalah724@gmail.com). Deploys are pull-based: CI → `production` branch → server cron (log: ~/deploy.log).
- [x] Official logo extracted as vectors from the brand book; favicon + app icons; dashboard favicon, login logo, "Welcome to SAF" texts

## Phase 1 — Commerce backend + admin dashboard ✅ (live)
- [x] Medusa 2.24 in `apps/backend` (own npm install; React 19)
- [x] Seed: store "SAF", EGP, Egypt region, Cash on Delivery (`pp_system_default`), 14% VAT inclusive,
      Alexandria warehouse, 5 shipping zones covering all 27 governorates, free shipping ≥ 2,000 EGP,
      publishable key, categories (Tops/Cardigans/Sets), collection "First Drop", draft sample product (colour × size)
- [x] Verified: governorate pricing and free-shipping threshold via the store API; dashboard tested in a browser
- [x] Docker image, compose (backend + Redis + separate `medusa` DB), Caddy path routing, CI build, backups of all DBs
- [x] server-setup.sh seeds the store and creates the dashboard login
- [ ] Owner: add real products (6 hero pieces × 3 colourways × sizes), photos, prices, stock
- [ ] Optional: Cloudflare R2 for product images (env vars ready)

## Phase 2 — Storefront
- [ ] Home, shop/collection, product page, size guide, cart
- [ ] About, contact, policies, blog

## Phase 3 — Checkout
- [ ] Cash on Delivery, Paymob, shipping rates, order emails (Resend), WhatsApp

## Phase 4 — Launch
- [ ] SEO, analytics, Meta Pixel, performance, QA, domain

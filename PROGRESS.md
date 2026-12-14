# Progress & roadmap

Each work session picks up from here. Update it at the end of every session.

## Decisions
- English only at launch (Arabic/RTL later)
- Stack: Next.js storefront + Medusa backend/admin + Postgres
- Payments: Cash on Delivery + Paymob (cards, wallets). Shipping: local courier (TBD), rates per governorate
- **Cost policy: always the free or cheapest plan.** Hosting: one Oracle Cloud Always Free VM (Docker Compose: web + Postgres + Caddy, Medusa later); Cloudflare free; R2 for images; Resend free for email. Vercel is not used because its free plan forbids commercial use.
- Domain: TBD
- Oracle: account `safstore`, region Frankfurt, upgraded to Pay As You Go (still free), budget alert `safe-spend-limit` emails at any spend. Network `saf-vcn` with ports 80/443 open. Server `saf-server` (A1.Flex 2 OCPU / 12 GB, Ubuntu 24.04) not yet created: free capacity was full on 2026-12-14; retry after the upgrade completes.
- Prices are VAT-inclusive with 14% Egyptian VAT configured. **Confirm with the owner whether SAF is VAT-registered**; if not, set the Egypt tax rate to 0 in the dashboard.
- Shipping fees in the seed are placeholders (60/75/85/100/130 EGP by zone, free from 2,000 EGP). Owner to confirm real courier rates.

## Phase 0 — Waitlist & pipeline ✅ (code done)
- [x] pnpm monorepo, Next.js 16 app, brand tokens
- [x] Coming-soon page with waitlist (name, mobile, email) → Postgres
- [x] CI: lint, typecheck, build, Docker build; SSH auto-deploy
- [x] Docker Compose stack, deploy + backup scripts
- [ ] Create the Oracle VM (waiting on capacity/upgrade), run `deploy/server-setup.sh`, add SSH secrets (owner action)
- [ ] Replace placeholder logo with official SVG (waiting on asset)

## Phase 1 — Commerce backend + admin dashboard ✅ (code done)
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

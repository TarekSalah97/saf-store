# Progress & roadmap

Each work session picks up from here. Update it at the end of every session.

## Decisions
- English only at launch (Arabic/RTL later)
- Stack: Next.js storefront + Medusa backend/admin + Postgres
- Payments: Cash on Delivery + Paymob (cards, wallets). Shipping: local courier (TBD), rates per governorate
- **Cost policy: always the free or cheapest plan.** Hosting: one Oracle Cloud Always Free VM (Docker Compose: web + Postgres + Caddy, Medusa later); Cloudflare free; R2 for images; Resend free for email. Vercel is not used because its free plan forbids commercial use.
- Domain: **safknit.com** (Cloudflare Registrar, bought 2026-12-14). Setup: DNS A records `@` and `www` → 130.61.147.186 (Cloudflare: DNS only / grey cloud at first), then on the server `bash ~/saf-store/deploy/set-domain.sh example.com` (sets DOMAIN/SITE_URL, rebuilds, Caddy gets HTTPS). Until it exists the site runs on http; the dashboard login cookie is non-secure on http and switches to secure automatically when MEDUSA_BACKEND_URL is https.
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

## Phase 2 — Storefront (in progress)
- [x] 2026-12-14: store opened — `STORE_OPEN` now defaults to `true` (shop home replaces the coming-soon/waitlist page)
- [x] 2026-12-14: Home, shop/category/collection, product page, size guide, cart (branch `phase-2-storefront`)
  - Launch switch `STORE_OPEN` (deploy/.env, read at request time): `false` keeps the coming-soon + waitlist at `/`;
    shop pages are a hidden preview (reachable by URL, `noindex`). `true` shows the shop home. Apply with `docker compose up -d web`.
  - Routes: `/shop`, `/shop/[category]`, `/collections/[handle]`, `/products/[handle]`, `/size-guide`, `/cart`.
  - Next.js talks to Medusa server-side only (`src/lib/medusa/`). Catalogue cached in memory ~minutes, read at request time
    (backend isn't reachable during the Docker build). Cart id in an httpOnly cookie; add/update/remove via server actions.
  - Product page: colour swatches (brand colours by name, or option-value metadata `hex`), sizes greyed out per colour when
    out of stock, variant thumbnail per colour, optional per-product `size_chart` metadata shown under "Fit & fabric".
  - Placeholder image (ice + stripes, "Photo coming soon") until products have photos.
  - Mobile pass (360px → desktop): menu button + panel on phones, compact sticky header, no sideways scrolling,
    tap targets ≥ 40px, 2-column product grid, size table fits without scrolling, product photo capped so name/price show.
  - Verified locally against Medusa with demo products: browse, add to bag, header count, quantity, remove, totals,
    free-delivery progress. Build passes with the backend offline.
- [ ] **Owner to confirm:** size-guide measurements in `src/app/(store)/size-guide/page.tsx` are placeholders.
- [ ] About, contact, policies (delivery, returns/exchanges, privacy, terms — need owner's real policies), blog
- [ ] Nice-to-have: product JSON-LD, "related products", search
- Known: a missing product/category shows the not-found page but with HTTP 200 (streamed); revisit in Phase 4 SEO.

## Phase 3 — Checkout
- [ ] Cart page has a disabled "Checkout — coming soon" button to replace
- [ ] Cash on Delivery, Paymob, shipping rates, order emails (Resend), WhatsApp

## Phase 4 — Launch
- [ ] SEO, analytics, Meta Pixel, performance, QA, domain
- [x] Store open (`STORE_OPEN=true`), shop pages indexable (noindex removed 2026-12-14)

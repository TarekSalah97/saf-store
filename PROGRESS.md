# Progress & roadmap

Each work session picks up from here. Update it at the end of every session.

## Decisions
- English only at launch (Arabic/RTL later)
- Stack: Next.js storefront + Medusa backend/admin + Postgres
- Payments: Cash on Delivery + Paymob (cards, wallets). Shipping: local courier (TBD), rates per governorate
- **Cost policy: always the free or cheapest plan.** Hosting: one Oracle Cloud Always Free VM (Docker Compose: web + Postgres + Caddy, Medusa later); Cloudflare free; R2 for images; Resend free for email. Vercel is not used because its free plan forbids commercial use.
- Domain: **safknit.com** (Cloudflare Registrar, bought 2026-12-14), **live with HTTPS since 2026-12-15** for safknit.com + www; dashboard https://safknit.com/app. Cloudflare records are DNS only (grey); to proxy later set SSL/TLS to Full (strict) first. How it was set up: DNS A records `@` and `www` → 130.61.147.186 (Cloudflare: DNS only / grey cloud at first), then on the server `bash ~/saf-store/deploy/set-domain.sh safknit.com` (sets DOMAIN/SITE_URL, rebuilds, Caddy gets HTTPS). The dashboard login cookie is secure automatically because MEDUSA_BACKEND_URL is https. Log in at the non-www address (CORS allows only https://safknit.com).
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
- [x] 2026-12-15: product images on Cloudflare R2 — bucket `saf-media`, public at https://media.safknit.com (keys only in the server's deploy/.env). Uploads verified going to R2, not the server disk.

## Phase 2 — Storefront (in progress)
- [x] 2026-12-14: store opened (reversed 2026-12-16)
- [x] 2026-12-16: **store closed again until launch** — `STORE_OPEN` defaults to `false`: the live shop showed only sample products and couldn't take orders. The waitlist is back at `/`. Shop pages still open by URL, with a `noindex` header (`src/proxy.ts`).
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
- [x] 2026-12-16: delivery page (`/delivery`, zones in `src/lib/egypt.ts` — keep in sync with the dashboard and seed)
- [x] 2026-12-16: returns, privacy, terms written as **drafts** (banner, not linked, noindex). Owner approves → set
      `POLICIES_CONFIRMED = true` in `src/lib/site.ts`; the footer and checkout then link to them.
- [x] 2026-12-16: contact page + social links, hidden until filled in `CONTACT` in `src/lib/site.ts`
- [x] 2026-12-16, after comparing with tajsisters.com: "Wear it with" suggestions, "Only N left" (3 or fewer, real stock),
      email sign-up in the footer and bag, model/care notes (product metadata `model`, `care`), product JSON-LD, sitemap, robots.
      Not copied on purpose: entry popup, "people are viewing this" counter.
- [ ] Later: customer reviews (after real orders), instalments (with Paymob), search/sort (when the catalogue grows), About, blog
- Known: a missing product/category shows the not-found page but with HTTP 200 (streamed); revisit in Phase 4 SEO.

## Sample products (for review only)
- 14 SAMPLE products from the SS27 line sheet (PDF pages 2–3): 3 sets, 2 jackets (from the sets, in Cardigans — the line sheet has no
  cardigans), 7 tops, 2 trousers (no category; shown in Shop all). Sketch images in `apps/web/public/demo-products/`, prices and
  descriptions are placeholders, colours named from yarn codes (see `SWATCHES` in `apps/web/src/lib/shop.ts`).
- Script `apps/backend/src/scripts/demo-products.ts`, tagged `metadata.demo = true`. On the server, from `~/saf-store/deploy`:
  - add: `docker compose exec backend npx medusa exec ./src/scripts/demo-products.js`
  - **remove before real launch**: `docker compose exec backend npx medusa exec ./src/scripts/demo-products.js remove`
- Home category tiles use sketch images from `apps/web/public/categories/` (Cardigans tile = SET 03 jackets). Replace with real photos later.

## Next up (suggested order)
1. Owner: Resend account + keys (order emails), private `saf-backups` R2 bucket + keys (see README → Deployment)
2. Owner: approve or change the draft policies; send contact/social links
3. Owner content: real products + photos, VAT answer, courier rates, size measurements, policy texts
4. Paymob (cards, wallets, instalments)
5. Launch: remove sample products, set `STORE_OPEN=true`, place one real order

Platform decision 2026-12-16: stay on Medusa, not Shopify (monthly fee, plus 2% on card payments because Shopify Payments isn't in Egypt).
Reconsider if checkout isn't reliable by the end of January 2027 or nobody can maintain the server.

## Phase 3 — Checkout
- [x] 2026-12-16: Cash on Delivery checkout: `/checkout` (guest; mobile required, email optional) → `/order-confirmed`.
      Fee per governorate comes from Medusa; the order is refused if the total differs from what the customer saw.
      Sample products (SKU `DEMO-…`) can't be ordered unless `CHECKOUT_TEST=true`.
- [x] 2026-12-16: order emails to customer + owner (`apps/backend/src/subscribers/order-placed.ts`), inactive until Resend keys are set
- [x] 2026-12-16: backup script can copy to a private R2 bucket, inactive until `BACKUP_S3_*` is set
- [ ] Paymob, WhatsApp

## Phase 4 — Launch
- [ ] SEO, analytics, Meta Pixel, performance, QA, domain
- [ ] `STORE_OPEN=true` (shop pages become indexable automatically)

# Progress & roadmap

Each work session picks up from here. Update it at the end of every session.

## Decisions
- English only at launch (Arabic/RTL later)
- Stack: Next.js storefront + Medusa backend/admin + Postgres
- Payments: Cash on Delivery + Paymob (cards, wallets). Shipping: local courier (TBD), rates per governorate
- **Cost policy: always the free or cheapest plan.** Hosting: one Oracle Cloud Always Free VM (Docker Compose: web + Postgres + Caddy, Medusa later); Cloudflare free; R2 for images; Resend free for email. Vercel is not used because its free plan forbids commercial use.
- Domain: TBD

## Phase 0 — Waitlist & pipeline ✅ (code done)
- [x] pnpm monorepo, Next.js 16 app, brand tokens
- [x] Coming-soon page with waitlist (name, mobile, email) → Postgres
- [x] CI: lint, typecheck, build, Docker build; SSH auto-deploy
- [x] Docker Compose stack, deploy + backup scripts
- [ ] Create the Oracle VM, add SSH secrets, first deploy (owner action)
- [ ] Replace placeholder logo with official SVG (waiting on asset)

## Phase 1 — Commerce backend + admin dashboard
- [ ] Medusa in `apps/backend`; EGP region, Egypt governorates
- [ ] Product model: 6 hero pieces × 3 colourways × sizes
- [ ] Admin users, inventory, orders
- [ ] Deploy backend; CI/CD

## Phase 2 — Storefront
- [ ] Home, shop/collection, product page, size guide, cart
- [ ] About, contact, policies, blog

## Phase 3 — Checkout
- [ ] Cash on Delivery, Paymob, shipping rates, order emails (Resend), WhatsApp

## Phase 4 — Launch
- [ ] SEO, analytics, Meta Pixel, performance, QA, domain

# SAF — e-commerce

Women's knitwear brand, selling in Egypt. Launch: March 2027.

## Structure

```
apps/web        Next.js storefront (coming-soon + waitlist until STORE_OPEN=true, then the shop) — pnpm workspace
apps/backend    Medusa 2 commerce backend + admin dashboard — own npm install (React 19)
deploy/         Docker Compose stack, Caddy routing, server setup / deploy / backup scripts
.github/        CI: lint, typecheck, builds, Docker images, release to `production`
```

## Local development

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local   # add DATABASE_URL (optional in dev)
pnpm dev                                       # http://localhost:3000
```

Without `DATABASE_URL`, waitlist sign-ups are only logged to the console in development.
For the shop pages, run the backend (below) and set `MEDUSA_PUBLISHABLE_KEY` (printed by the seed) in `.env.local`;
`STORE_OPEN=true` shows the shop home at `/`. The seed's sample product is a draft — publish it in the dashboard to see it.

Store backend + dashboard (needs Postgres and Redis running locally):

```bash
cd apps/backend
npm install
cp .env.template .env               # set DATABASE_URL
npx medusa db:migrate
npm run seed                        # Egypt region, governorate shipping, COD, sample product
npx medusa user -e you@example.com -p yourpassword
npm run dev                         # API http://localhost:9000, dashboard http://localhost:9000/app
```

Storefront database (Drizzle ORM, Postgres):

```bash
pnpm --filter web db:generate   # after editing src/lib/db/schema.ts
pnpm --filter web db:migrate    # apply migrations to DATABASE_URL
```

## Deployment (free-tier first)

Everything runs on **one free server** (Oracle Cloud Always Free, Arm VM, 2 cores / 12 GB RAM) using
Docker Compose: Next.js storefront, Medusa backend + dashboard, Postgres, Redis, and Caddy (free automatic HTTPS).

One domain serves everything. Caddy sends `/app` (dashboard), `/admin`, `/store`, `/auth`, `/hooks`, `/static` and `/health`
to Medusa, and everything else to the storefront. **Storefront pages must not use these paths.**

- **Automatic deploy:** on every push to `main`, GitHub Actions runs lint, typecheck, builds and Docker image builds.
  If everything passes, it moves the `production` branch to that commit. The server checks `production` every
  2 minutes (`deploy/auto-deploy.sh` via cron) and redeploys. No GitHub secrets or inbound SSH needed.
  Deploy log on the server: `~/deploy.log`.
- **Server setup (one time):** create a key on the server (`ssh-keygen -t ed25519 -N "" -f ~/.ssh/github_repo`),
  add its `.pub` as a read-only **deploy key** on GitHub, clone the repo to `~/saf-store`, then run
  `ADMIN_EMAIL=you@example.com bash ~/saf-store/deploy/server-setup.sh`. It installs Docker, opens ports, generates
  secrets, deploys, seeds the store, schedules auto-deploy + backups, and prints a dashboard invite link.
- **Domain + HTTPS:** DNS A records `@` and `www` → server IP (Cloudflare: DNS only), then on the server
  `bash ~/saf-store/deploy/set-domain.sh safknit.com`. Caddy gets and renews the certificates itself.
- **Product images (Cloudflare R2):** create bucket `saf-media`; Settings → Custom Domains → `media.safknit.com`;
  R2 → Manage API tokens → *Object Read & Write* for that bucket. Put `S3_BUCKET`, `S3_ENDPOINT`
  (`https://<account-id>.r2.cloudflarestorage.com`), `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` and
  `S3_FILE_URL=https://media.safknit.com` in `deploy/.env` (never in git), then
  `docker compose up -d --force-recreate backend`. New uploads go to R2; files uploaded before stay on the server.
- **Launch switch:** `STORE_OPEN` in `deploy/.env`. `false` (default) shows the waitlist, hides shop pages from Google and
  accepts no orders; `true` opens the shop. Sample products can never be ordered unless `CHECKOUT_TEST=true`
  (for test orders before launch; turn it off afterwards). Apply with `docker compose up -d web`.
- **Order emails (Resend):** verify `safknit.com` in Resend (it lists the DNS records to add in Cloudflare), then set
  `RESEND_API_KEY`, `ORDER_EMAIL_FROM` and `ORDER_NOTIFY_EMAIL` in `deploy/.env` and run `docker compose up -d backend`.
- **Backups:** `deploy/backup.sh` via a nightly cron job (databases only, 14 days on the server). To also copy them to R2,
  create a second bucket `saf-backups` **without public access or a custom domain**, make an *Object Read & Write* token for
  that bucket only, and set `BACKUP_S3_BUCKET`, `BACKUP_S3_ACCESS_KEY_ID`, `BACKUP_S3_SECRET_ACCESS_KEY` in `deploy/.env`.
  Add a lifecycle rule on the bucket to delete files after e.g. 60 days. Never use `saf-media`: it is public.
- **Fallback:** any Ubuntu VPS with ≥4 GB RAM; the same scripts work unchanged. (Hetzner raised prices in 2026; check current pricing.)

| Need | Choice | Cost |
| --- | --- | --- |
| Server (web, backend, DB) | Oracle Cloud Always Free (Pay As You Go account, $1 budget alert) | $0 |
| DNS, CDN, SSL | Cloudflare free + Caddy | $0 |
| Product images | Cloudflare R2 (10 GB free) | $0 |
| Transactional email | Resend free (100/day, 3,000/month) | $0 |
| CI/CD | GitHub Actions (free minutes) | $0 |
| Payments | Cash on Delivery + Paymob (per-transaction fee only) | no monthly fee |
| Domain | registered at cost via Cloudflare | ~$10/year |

## Brand

Colours: cherry `#8E1826`, ice blue `#DEE9F2`, dark chocolate `#3C2722`, white.
Type: Cascadia Code (UI). Logo: Freestyle Script wordmark + Cascadia Code Bold tagline.

Official logo files (vectors extracted from the brand book, page 7) are in `apps/web/public/brand/`:
`saf-logo-light.svg` (brown, for light stripes), `saf-logo-dark.svg` (white, for dark stripes) and
`saf-wordmark-brown/white.svg` (no tagline, for small spaces). Favicon and app icons live in `apps/web/src/app/`
(icon.svg, favicon.ico, apple-icon.png) and `apps/web/public/icon-*.png`. The dashboard uses the same favicon and
shows the logo on its login page (`apps/backend/src/admin`).
Logo rules: brown on light stripes, white on dark stripes; keep the outline; min 60px; never stretch, rotate,
add effects or change the font.

See `PROGRESS.md` for the roadmap and status.

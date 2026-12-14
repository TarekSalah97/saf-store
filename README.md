# SAF — e-commerce

Women's knitwear brand, selling in Egypt. Launch: March 2027.

## Structure

```
apps/web        Next.js storefront (currently: coming-soon + waitlist)
apps/backend    (Phase 2) Medusa commerce backend + admin dashboard
.github/        CI: lint, typecheck, build, DB migrations
```

## Local development

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local   # add DATABASE_URL (optional in dev)
pnpm dev                                       # http://localhost:3000
```

Without `DATABASE_URL`, waitlist sign-ups are only logged to the console in development.

Database (Drizzle ORM, Postgres):

```bash
pnpm --filter web db:generate   # after editing src/lib/db/schema.ts
pnpm --filter web db:migrate    # apply migrations to DATABASE_URL
```

## Deployment (free-tier first)

Everything runs on **one free server** (Oracle Cloud Always Free, Arm VM, 2 cores / 12 GB RAM) using
Docker Compose: the Next.js app, Postgres, and Caddy (free automatic HTTPS). Medusa is added to the same stack in Phase 1.

- **Automatic deploy:** on every push to `main`, GitHub Actions runs lint, typecheck, build and a Docker image build,
  then connects to the server over SSH and runs `deploy/deploy.sh` (pull → build → migrate → restart).
  Repository secrets needed: `SSH_HOST`, `SSH_USER`, `SSH_KEY`.
- **Server setup (one time):** install Docker, `git clone` this repo to `~/saf-store`,
  `cp deploy/.env.example deploy/.env` and fill it in, then run `./deploy/deploy.sh`.
- **Backups:** `deploy/backup.sh` via a nightly cron job.
- **Fallback** if Oracle has no capacity: Hetzner CX22 (about €4/month). The same scripts work unchanged.

| Need | Choice | Cost |
| --- | --- | --- |
| Server (web, backend, DB) | Oracle Cloud Always Free | $0 |
| DNS, CDN, SSL | Cloudflare free + Caddy | $0 |
| Product images | Cloudflare R2 (10 GB free) | $0 |
| Transactional email | Resend free (100/day, 3,000/month) | $0 |
| CI/CD | GitHub Actions (free minutes) | $0 |
| Payments | Cash on Delivery + Paymob (per-transaction fee only) | no monthly fee |
| Domain | registered at cost via Cloudflare | ~$10/year |

## Brand

Colours: cherry `#8E1826`, ice blue `#DEE9F2`, dark chocolate `#3C2722`, white.
Type: Cascadia Code (UI); the logo uses Freestyle Script and will be delivered as an SVG.
The logo font on the site is a temporary stand-in (Kaushan Script) until that SVG arrives.
Logo rules: keep the outline; the tagline always sits on a plain stripe, never over stripes.

See `PROGRESS.md` for the roadmap and status.

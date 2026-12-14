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

## Deployment

- **Storefront → Vercel**, via its GitHub integration: every push to `main` deploys to
  production and every other branch or PR gets a preview URL.
  Project settings: *Root Directory* `apps/web`, framework Next.js.
- **Database → Neon Postgres**, added from Vercel's Storage tab, which sets `DATABASE_URL` automatically.
- **Migrations** run in GitHub Actions after CI passes. Add `DATABASE_URL` as a secret on the
  `production` (and optionally `staging`) environment in GitHub → Settings → Environments.

## Brand

Colours: cherry `#8E1826`, ice blue `#DEE9F2`, dark chocolate `#3C2722`, white.
Type: Cascadia Code (UI); the logo uses Freestyle Script and will be delivered as an SVG.
The logo font on the site is a temporary stand-in (Kaushan Script) until that SVG arrives.
Logo rules: keep the outline; the tagline always sits on a plain stripe, never over stripes.

See `PROGRESS.md` for the roadmap and status.

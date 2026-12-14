# Notes for Claude

- Read `PROGRESS.md` first; update it at the end of each session.
- pnpm monorepo. The storefront is in `apps/web` (Next.js 16, App Router, `cacheComponents` on).
  Next.js 16 differs from older versions: check `node_modules/next/dist/docs/` before using unfamiliar APIs.
- `apps/backend` is Medusa 2 with its **own npm install** (not in the pnpm workspace), to avoid React version clashes.
  Run `npm run build` there before committing backend changes. The seed is in `src/scripts/seed.ts`.
- Routing: Caddy sends `/app`, `/admin`, `/store`, `/auth`, `/hooks`, `/static` and `/health` to Medusa. Storefront routes must not use these paths (use `/shop`, `/products/...`).
- Before you commit, run `pnpm lint && pnpm typecheck && pnpm build`.
- Brand tokens are in `apps/web/src/app/globals.css` (`cherry`, `ice`, `chocolate`). Follow the logo rules in the README.
- The market is Egypt: prices in EGP, Egyptian mobile number format, Cash on Delivery is important.
- Never commit secrets. Keep env vars documented in `.env.example`.

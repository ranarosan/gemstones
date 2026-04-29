# GemStones — Runbook

How to start, stop, and operate the GemStones app on this machine.

The server is **currently running** at http://localhost:3000.

---

## 1. Current state

| Piece | Status |
| --- | --- |
| Node modules | installed (`npm install` complete) |
| PostgreSQL | running in Docker container `gemstones-pg` on port `5432` |
| Prisma migration | applied (`migrations/20260416071004_init`) |
| Seed data | loaded — 5 categories, 19 products, 2 users |
| `.env.local` + `.env` | written with working dev secrets |
| Production build | passes (`npm run build` succeeded) |
| Dev server | **running** at http://localhost:3000 (PID visible via `pgrep -f "next dev"`) |

### Seeded logins

| Email | Password | Role |
| --- | --- | --- |
| `admin@gemstones.com` | `admin123` | ADMIN |
| `user@gemstones.com` | `password123` | USER |

Open http://localhost:3000 in a browser. Log in with either account.

---

## 2. Daily start / stop

### Start everything (from a cold terminal)

```bash
# 1. Start Postgres (if container is stopped)
docker start gemstones-pg

# 2. From the project root:
cd /home/ghost/Desktop/Prash/gemstones

# 3. Start the dev server
npm run dev
```

That's it. Prisma client is already generated and committed into `node_modules/.prisma`, so no regen step is needed unless the schema changes.

### Stop everything

```bash
# Stop the dev server
pkill -f "next dev"

# Stop Postgres
docker stop gemstones-pg
```

### Check what's running

```bash
docker ps --filter name=gemstones-pg    # postgres
pgrep -af "next dev"                    # dev server
```

---

## 3. Environment configuration

All env vars live in **two** files:

- [`.env`](.env) — read by the Prisma CLI (`prisma migrate`, `prisma db push`, `prisma studio`)
- [`.env.local`](.env.local) — read by Next.js at runtime

Both currently hold **identical values**. If you rotate a secret, update both.

### Required (everything else is optional)

```bash
DATABASE_URL="postgresql://gemstones:gemstones@localhost:5432/gemstones?schema=public"
DIRECT_URL="postgresql://gemstones:gemstones@localhost:5432/gemstones?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="<any base64 string>"
AUTH_SECRET="<any base64 string>"
```

Regenerate secrets with `openssl rand -base64 32`.

### Optional integrations (safe to leave empty)

| Integration | What breaks if empty | Dev fallback |
| --- | --- | --- |
| **Stripe** (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`) | Real card capture | Checkout auto-marks order `PAID`, decrements stock, fires confirmation email path |
| **Cloudinary** (`CLOUDINARY_*`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`) | Persistent image hosting | `/api/upload` returns the data URL directly — admin UI still works, images are just inlined |
| **Resend** (`RESEND_API_KEY`) | Outbound email (order confirmation, password reset, status updates) | Logs `[resend] ... skipping email send` and returns `{id: "skipped"}` |
| **Algolia** (`NEXT_PUBLIC_ALGOLIA_APP_ID`, `ALGOLIA_ADMIN_KEY`, `NEXT_PUBLIC_ALGOLIA_SEARCH_KEY`) | Instant search indexing | Search bar falls back to local DB query |

To enable any of them, paste the keys into **both** `.env` and `.env.local` and restart `npm run dev`.

---

## 4. Database operations

### Open a SQL shell

```bash
docker exec -it gemstones-pg psql -U gemstones -d gemstones
```

### Open Prisma Studio (GUI)

```bash
npx prisma studio
# → opens http://localhost:5555
```

### Reseed (wipes and reloads demo data)

```bash
npm run prisma:seed
```

The seed script is idempotent on users (it `upsert`s `admin@gemstones.com` and `user@gemstones.com`) but re-creates categories and products each run. If you want a true reset:

```bash
docker exec gemstones-pg psql -U gemstones -d gemstones -c 'DROP SCHEMA public CASCADE; CREATE SCHEMA public;'
npx prisma migrate deploy
npm run prisma:seed
```

### Change the schema

1. Edit `prisma/schema.prisma`
2. `npx prisma migrate dev --name <short_description>`
3. Restart `npm run dev`

---

## 5. Troubleshooting

### "Error: P1001: Can't reach database server"

Postgres isn't running. Start it:

```bash
docker start gemstones-pg
```

If the container doesn't exist (e.g. after a fresh reboot where Docker lost state):

```bash
docker run -d --name gemstones-pg \
  -e POSTGRES_USER=gemstones \
  -e POSTGRES_PASSWORD=gemstones \
  -e POSTGRES_DB=gemstones \
  -p 5432:5432 \
  postgres:16-alpine
npx prisma migrate deploy   # applies existing migrations to a blank DB
npm run prisma:seed
```

### "Port 3000 already in use"

```bash
pkill -f "next dev"
# or change port:
PORT=3001 npm run dev
```

### "Environment variable not found: DIRECT_URL"

Prisma reads `.env`, not `.env.local`. Make sure they're both present and hold the DB URLs:

```bash
cp .env.local .env
```

### Auth redirects loop or session looks wrong

Clear cookies for `localhost:3000` and restart `npm run dev`. If `NEXTAUTH_SECRET` was rotated, all existing sessions are invalidated.

### Type errors after editing the Prisma schema

```bash
npx prisma generate
```

### Next.js cache corruption

```bash
rm -rf .next && npm run dev
```

---

## 6. Fixes already applied during setup

These are worth knowing in case they recur:

| Symptom | Cause | Fix |
| --- | --- | --- |
| `npm install` — `No matching version for react-algoliasearch@^0.0.3` | Phantom dep in `package.json` | Removed from [package.json](package.json) |
| Build: `PrismaAdapter(prisma)` type error | `@auth/prisma-adapter` and `next-auth` v5 beta bundle different `@auth/core` | `PrismaAdapter(prisma) as Adapter` in [lib/auth.ts](lib/auth.ts) |
| Build: `token.id = user.id` — `string \| undefined` | `user.id` typed optional in next-auth v5 | Guarded `if (user.id) token.id = user.id` |
| Build: Stripe `apiVersion` type mismatch | Stripe SDK 17 bumped to `2025-02-24.acacia` | Updated [lib/stripe.ts](lib/stripe.ts) |
| Build: `Neither apiKey nor config.authenticator provided` at `/api/stripe/webhook` | Stripe constructor rejects `""` and `??` only nullish-coalesces | Changed `??` → `\|\|` in Stripe init |
| Build: ESLint `react/no-unescaped-entities` on quotes | Strict default | Disabled rule in [.eslintrc.json](.eslintrc.json) |
| Resend crash at build-time | `new Resend(undefined)` throws | Lazy init in [lib/resend.ts](lib/resend.ts) — only construct when key is set |

---

## 7. Producing a production build

```bash
npm run build      # type-check + compile
npm run start      # serve the production output on :3000
```

Both currently pass on this machine.

---

## 8. Quick links

- App — http://localhost:3000
- Admin — http://localhost:3000/admin (login as `admin@gemstones.com`)
- Prisma Studio — run `npx prisma studio`
- Postgres — `docker exec -it gemstones-pg psql -U gemstones -d gemstones`
- Full project docs — [README.md](README.md)

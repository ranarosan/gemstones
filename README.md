# GemStones

A production-ready, full-stack luxury jewelry & diamond eCommerce platform built with the Next.js 14 App Router, TypeScript, Prisma, NextAuth.js v5, Stripe, Cloudinary, Resend, and Algolia.

GemStones ships with a complete storefront, customer account area, Stripe-powered checkout, an admin dashboard for managing the catalog / orders / users, and 20 demo products across 5 categories ready to go after seeding.

---

## Feature list

### Storefront
- Luxury homepage — hero banner, category grid, featured products, testimonials, newsletter signup
- Catalog with filtering (category, price, in-stock), sort, and pagination
- Product detail — image gallery, size selector, stock indicator, reviews, JSON-LD structured data
- Cart drawer + full cart page with Zustand + localStorage persistence
- Wishlist (persisted, auth-gated transfer to cart)
- 2-step Stripe Checkout (shipping → review), free shipping over $500, 8% tax
- Order confirmation + transactional email via Resend
- Algolia instant search (falls back gracefully when unconfigured)

### Auth & account
- NextAuth.js v5 with Credentials + email
- Register / login / forgot password / reset password flows (zod-validated)
- Session JWT augmented with `role`
- `/profile`, `/orders`, `/orders/[id]`, `/wishlist` customer pages

### Admin dashboard (role-gated)
- Stats overview (revenue, orders, users, top products)
- Products CRUD with Cloudinary image upload (drag & drop, reorder)
- Categories CRUD
- Orders table with status transitions (PENDING → PROCESSING → SHIPPED → DELIVERED)
- Users table with role management

### Platform
- Fully typed (no `any`), zod validation on every form & API route
- Middleware-based route protection (admin + auth gates)
- Mobile-first responsive design, gold + luxury-black + cream palette
- Playfair Display (serif headings) + Inter (sans body)
- SEO metadata + Open Graph on every route
- Graceful degradation: Stripe / Cloudinary / Resend / Algolia all fall back to safe no-ops when their env vars are missing, so the app runs end-to-end without any paid third parties in development

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS + shadcn/ui (Radix primitives) |
| Auth | NextAuth.js v5 (Auth.js) + Prisma adapter |
| Database | PostgreSQL via Supabase |
| ORM | Prisma 5 |
| State | Zustand (with `persist`) |
| Forms | React Hook Form + zod |
| Images | Cloudinary |
| Payments | Stripe Checkout + webhooks |
| Email | Resend |
| Search | Algolia |
| Deployment | Vercel |

---

## Prerequisites

- Node.js **18.17+** (20 LTS recommended)
- npm / pnpm / yarn
- A PostgreSQL database (Supabase free tier works)
- *(Optional)* Stripe, Cloudinary, Resend, Algolia accounts — only needed for the features that use them. The app runs locally without any of these.

---

## Setup

### 1. Clone & install

```bash
git clone <your-repo-url> gemstones
cd gemstones
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Fill in at minimum:

```bash
DATABASE_URL="postgresql://user:pass@host:5432/gemstones?sslmode=require"
DIRECT_URL="postgresql://user:pass@host:5432/gemstones?sslmode=require"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="<openssl rand -base64 32>"
AUTH_SECRET="<openssl rand -base64 32>"
```

Generate secrets with:

```bash
openssl rand -base64 32
```

Leave Stripe / Cloudinary / Resend / Algolia keys empty to use the built-in dev fallbacks.

### 3. Migrate & seed the database

```bash
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
```

The seed script creates:
- **5 categories** — Rings, Necklaces, Earrings, Bracelets, Watches
- **20 demo products** ($299–$24,999) with Unsplash imagery
- **Admin user** — `admin@gemstones.com` / `admin123`
- **Customer user** — `user@gemstones.com` / `password123`

### 4. Start the dev server

```bash
npm run dev
```

Open http://localhost:3000.

---

## Creating the first admin user

The seed script provisions `admin@gemstones.com` with the `ADMIN` role. To promote an existing user, either:

- Edit the row in Prisma Studio (`npx prisma studio`) and set `role = ADMIN`, or
- Sign in as the seeded admin and change roles from `/admin/users`.

Admin routes (`/admin/**`) are role-gated by [`middleware.ts`](middleware.ts) — non-admin users are redirected to `/`.

---

## Stripe webhooks (local)

```bash
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Copy the `whsec_…` secret the CLI prints into `STRIPE_WEBHOOK_SECRET`.

Without Stripe keys the checkout flow auto-confirms the order, decrements stock, and sends the confirmation email — useful for demos.

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run prisma:generate` | Regenerate Prisma client |
| `npm run prisma:migrate` | Run dev migration |
| `npm run prisma:push` | Push schema without a migration |
| `npm run prisma:seed` | Reseed the database |

---

## Deployment — Vercel + Supabase

1. **Create a Supabase project.** Copy the connection string from *Project Settings → Database → Connection string* (use the pooled URI for `DATABASE_URL` and the direct URI for `DIRECT_URL`).
2. **Push the schema:**
   ```bash
   npm run prisma:push
   npm run prisma:seed
   ```
3. **Push the repo to GitHub / GitLab.**
4. **Import the project on Vercel.** Framework preset: Next.js. Add every variable from `.env.example` to *Project Settings → Environment Variables*.
5. **Set `NEXTAUTH_URL`** to your production domain (e.g. `https://gemstones.vercel.app`).
6. **Add the Stripe webhook endpoint** at `https://<your-domain>/api/stripe/webhook` and paste the resulting signing secret into `STRIPE_WEBHOOK_SECRET`.
7. **Deploy.** Vercel runs `postinstall` → `prisma generate` automatically.

### Custom domain

Point a CNAME to `cname.vercel-dns.com`. Update `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL` to the new domain and redeploy.

---

## Project structure

```
app/
  (auth)/          login / register / forgot-password / reset-password
  (store)/         home, shop, product, cart, checkout, orders, wishlist, profile
  admin/           dashboard, products, categories, orders, users
  api/             auth, products, categories, orders, stripe, upload, newsletter
components/
  admin/           admin-only UI (forms, tables)
  store/           storefront UI (cart drawer, product cards, checkout)
  ui/              shadcn/ui primitives
lib/               prisma, auth, stripe, cloudinary, resend, algolia, validations
prisma/            schema + seed
store/             Zustand cart & wishlist
types/             shared types extending Prisma models
middleware.ts      route protection
```

---

## Screenshots

_Add screenshots of the homepage, product detail, cart drawer, checkout, and admin dashboard here once deployed._

---

## License

MIT

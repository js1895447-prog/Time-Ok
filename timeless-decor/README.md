# Timeless Decor: Full-Stack Portfolio & Catalogue Website

A premium, minimalist website for a family-owned wall clock and home decor business.
Customers browse a dynamic catalogue and enquire on WhatsApp; the owner manages everything from a private admin dashboard.

**Stack:** Next.js 16 (App Router) · React 19 · Tailwind CSS · Framer Motion · Node.js · MongoDB (Mongoose) · Cloudinary

---

## What you get

**Public website**
- Homepage: hero, featured collections, featured products, about, "why choose us", contact + enquiry form
- Collection page: grid, category filter, search, sorting, pagination (all results come from MongoDB)
- Product pages (`/products/<slug>`): image gallery with hover zoom, description, specifications, colour/size options, related products, "Enquire on WhatsApp"
- About and Contact pages, sticky responsive navigation with search, floating WhatsApp button
- SEO: page titles, meta descriptions, Open Graph, canonical URLs, JSON-LD product data, `sitemap.xml`, `robots.txt`, alt text, semantic HTML

**Admin dashboard (`/admin`)**
- Secure sign-in / sign-out (bcrypt + signed httpOnly cookie, rate-limited)
- Products: add, edit, delete, upload multiple images (Cloudinary in production; local files in development), choose the cover image, prices, featured toggle, colours, sizes, specifications. Uploads are limited to 4 MB on Vercel and 8 MB elsewhere.
- Categories: add, edit, delete, cover image, "Wall Clocks" / "Wall Decor" menu grouping
- Enquiries: read, mark read/replied, reply by email / call / WhatsApp, delete
- Settings: **WhatsApp number**, phone, email, address, social links, hero and about images, about text, currency, password change

Every change in the admin appears on the public site immediately because pages are rendered from the database on each request.

---

## 1. Prerequisites

- **Node.js 20.9 or newer** (https://nodejs.org)
- A **MongoDB** database. The free MongoDB Atlas tier works well (https://www.mongodb.com/atlas)
- A free **Cloudinary** account for production image uploads (https://cloudinary.com). Local development can store uploads in `public/uploads/` without Cloudinary.

## 2. Installation

```bash
cd timeless-decor
npm ci
```

Create a private local environment file from the template:

```powershell
# Windows PowerShell
Copy-Item .env.example .env.local
```

On macOS/Linux, use `cp .env.example .env.local`. Fill in `.env.local`:

| Variable | What it is |
|---|---|
| `MONGODB_URI` | Your MongoDB connection string (Atlas: *Connect → Drivers*; add `/timeless-decor` as the database name) |
| `AUTH_SECRET` | Long random string. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Unique one-time seed credentials; do not reuse development credentials in production |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | From Cloudinary; optional for local development, required for production image uploads |
| `CLOUDINARY_FOLDER` | Optional Cloudinary folder (defaults to `timeless-decor`) |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` locally, your real domain in production |
| `NEXT_PUBLIC_BUSINESS_NAME` | Business name (can also be changed later in Admin → Settings) |
| `WHATSAPP_NUMBER` | Starting WhatsApp number with country code, digits only (changeable in Admin → Settings) |

**MongoDB Atlas:** use a dedicated database user with a strong unique password and only the permissions the app needs. Restrict Network Access where possible; a `0.0.0.0/0` allow rule is broad and should only be used as a deliberate trade-off when the hosting platform has no fixed egress IP.

## 3. Create the admin account and starter data

```bash
npm run seed          # admin account + 6 categories + default settings
# optional: also add 6 sample products so you can see the layout
npm run seed:demo
```

The seed is safe to run again; it never duplicates data. To reset the admin password to the `.env.local` value: `node scripts/seed.mjs --reset-admin`.

## 4. Run locally

```bash
npm run dev
```

- Website: http://localhost:3000
- Admin: http://localhost:3000/admin/login

**First steps in the admin**
1. Sign in with the email and password from `.env.local`, then change the password under **Settings**.
2. In **Settings**: set your WhatsApp number, phone, email, address, social links; upload the **hero image** and an **about image**.
3. In **Categories**: upload a cover image for each collection (shown on the homepage).
4. In **Products**: add your products with photos. Delete the demo ones if you seeded them.

## 5. Project structure

```
app/
  (site)/                public website (layout with navbar/footer)
    page.js              homepage
    collection/          catalogue with filters
    products/[slug]/     product detail pages
    about/  contact/
  admin/
    login/               sign-in page
    (panel)/             protected pages: dashboard, products, categories, enquiries, settings
  api/                   REST endpoints (see below)
  sitemap.js  robots.js  error.js  not-found.js
components/              reusable UI (Navbar, Hero, ProductCard, ...)
  admin/                 admin-only components (ProductForm, ImageUploader, ...)
lib/                     db connection, auth, validation (zod), data queries, WhatsApp helpers
models/                  Mongoose schemas: Product, Category, Admin, Enquiry, Setting
scripts/seed.mjs         creates admin, categories, settings, optional demo products
proxy.js                 blocks /admin/* for signed-out visitors
```

## 6. API endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/products?q=&category=&group=&sort=&page=&limit=&featured=` | public | List / search / filter / sort |
| POST | `/api/products` | admin | Create product |
| GET / PUT / DELETE | `/api/products/:id` | GET public, others admin | Read / update / delete |
| GET | `/api/categories` | public | List with product counts |
| POST | `/api/categories` | admin | Create |
| PUT / DELETE | `/api/categories/:id` | admin | Update / delete (blocked while products use it) |
| POST | `/api/enquiries` | public (rate-limited, honeypot) | Submit contact form |
| GET | `/api/enquiries?status=` | admin | List enquiries |
| PATCH / DELETE | `/api/enquiries/:id` | admin | Change status / delete |
| GET | `/api/settings` | public | Business settings |
| PUT | `/api/settings` | admin | Update settings |
| POST / DELETE | `/api/upload` | admin | Upload / remove image (Cloudinary in production; local files in development) |
| POST | `/api/auth/login` · `/logout` · `/password` | login public | Auth |

## 7. WhatsApp enquiries

"Enquire Now" / "Enquire on WhatsApp" opens `wa.me/<your number>` with a pre-filled message containing the product name, category, price, the colour/size the customer picked, and a link to the product page. Change the number any time in **Admin → Settings**. If no number is configured, the buttons fall back to the contact form (pre-filled with the product) so they never dead-end.

## 8. Deployment (Vercel, recommended)

1. Create a GitHub repository and push the source using the commands below. Do not commit `.env.local`, production environment files, or local development uploads.
2. On https://vercel.com choose **Add New → Project** and import the repository.
3. Configure the runtime variables listed below in Vercel's **Settings → Environment Variables**. Use a unique `AUTH_SECRET` and a production MongoDB database. Set `NEXT_PUBLIC_SITE_URL` to your final HTTPS domain.
4. Configure all three Cloudinary credentials for production. Vercel's filesystem is ephemeral; local `public/uploads/` storage is for development only.
5. Seed production once from your computer using the production `MONGODB_URI` and unique `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in an ignored local env file: `npm run seed`. Do not reuse the development admin password.
6. Deploy, add the custom domain in Vercel → *Settings → Domains*, then update `NEXT_PUBLIC_SITE_URL` to match it and redeploy.

**Vercel environment variables**

Runtime required: `MONGODB_URI`, `AUTH_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

Public/site settings: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_BUSINESS_NAME`, and `WHATSAPP_NUMBER`. These are public values; never put secrets in variables prefixed with `NEXT_PUBLIC_`.

Optional: `CLOUDINARY_FOLDER`. `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are only needed while running the seed command; do not leave them in Vercel after seeding unless you specifically need them there.

**GitHub first push (run from the project directory)**

```bash
git init
git add .
git status --short
git check-ignore -v .env.local
git diff --cached --name-only
git commit -m "Prepare Timeless Decor for deployment"
git branch -M main
git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git
git push -u origin main
```

Before committing, confirm `.env.local` is absent from `git diff --cached --name-only`. If a secret was ever committed, rotate it immediately; deleting the file in a later commit does not remove it from Git history.

**Other hosts / your own server:** `npm run build` then `npm start` (Node 20.9+). Set the same environment variables and put it behind HTTPS (nginx, Caddy, etc.). Admin cookies are marked `secure` in production, so HTTPS is required for login to work.

## 9. Security notes

- Passwords are hashed with bcrypt; sessions are signed JWTs in `httpOnly`, `sameSite=lax` browser-session cookies with no persistent cookie expiry. Signing out clears the cookie; there is no "Remember Me" option.
- Every admin mutation and private admin API verifies the signed session itself, in addition to the proxy guarding `/admin` pages. Product, category, and settings reads are intentionally public.
- All input is validated on the server with zod; the contact form has a honeypot and per-IP rate limiting. The rate limiter is in-memory, which is best-effort on serverless hosts. For heavy traffic add a shared store such as Upstash Redis.
- Image uploads require an admin session, enforce a size/type allowlist, and check file signatures before storage.
- Use a unique admin password and a random `AUTH_SECRET` of at least 32 characters. Never reuse local credentials in production; changing `AUTH_SECRET` signs everyone out.
- No permissive CORS policy is configured; browser requests use the site's same-origin defaults. Only non-secret public values belong in `NEXT_PUBLIC_*`.

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| "MONGODB_URI is not set" | Create `.env.local` (not `.env.example`) and restart `npm run dev` |
| Pages show "We couldn't load this page" | Check the connection string and the Atlas IP allow-list |
| Can't sign in | Run `npm run seed` first; use `--reset-admin` if you forgot the password |
| Image upload fails | Local development uses `public/uploads/`; production requires all three Cloudinary values |
| Images don't display | Only `res.cloudinary.com` and `images.unsplash.com` are allowed; add other hosts in `next.config.mjs` |

## 11. Extending the site

- New field on products: add it to `models/Product.js`, `lib/validators.js` and `components/admin/ProductForm.jsx`, then show it in `components/ProductInfo.jsx`.
- Brand colours live in `tailwind.config.cjs` (`ivory`, `cream`, `charcoal`, `bronze`); fonts are set in `app/layout.js`.

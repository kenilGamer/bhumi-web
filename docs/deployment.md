# Deployment

Recommended stack: **Vercel** (hosting) · **Neon** (PostgreSQL) · **Cloudflare R2** (uploaded media) · an SMTP provider (email).

## 1. Database (Neon)

1. Create a project and database. Copy the **pooled** connection string (`…-pooler…?sslmode=require`).
2. From your machine, apply the schema and seed the initial content once:

   ```bash
   DATABASE_URL="<neon url>" npx prisma migrate deploy
   DATABASE_URL="<neon url>" npm run db:seed
   DATABASE_URL="<neon url>" npm run admin:create -- --email owner@yourdomain --name "Owner Name"
   ```

   Keep the temporary password it prints; you'll change it at first sign-in.

## 2. Media storage (Cloudflare R2)

1. Create a bucket, enable public access (or connect a custom domain such as `media.yourdomain`).
2. Create an API token with *Object Read & Write* for that bucket.
3. You'll need: account ID, access key ID, secret access key, bucket name, public URL.

Legacy library images and the hero visual ship with the code (`public/media`); only new uploads go to R2.

## 3. Email

Any SMTP service works (Resend, Postmark, Amazon SES, or a Google Workspace account with an App Password). Without SMTP, enquiries are still saved and visible in the admin — only the emails are skipped (and logged).

## 4. Vercel

1. Import the repository; framework preset **Next.js**, root directory `bhumi-web`.
2. Build command: `npm run build` (runs `prisma generate && next build`). Install command: `npm install`.
3. Environment variables (Production):

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://www.yourdomain` — used for canonical URLs, sitemap, Open Graph |
| `DATABASE_URL` | Neon pooled URL |
| `IP_HASH_SALT` | `openssl rand -base64 32` |
| `STUDIO_NOTIFY_EMAIL` | where new enquiries are sent |
| `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASS` `MAIL_FROM` | your SMTP service |
| `R2_ACCOUNT_ID` `R2_ACCESS_KEY_ID` `R2_SECRET_ACCESS_KEY` `R2_BUCKET` `R2_PUBLIC_URL` | Cloudflare R2 |

The build reads content from the database to prerender pages, so `DATABASE_URL` must be available at build time.

1. Add your domain; Vercel provisions HTTPS. (The site sends HSTS headers, so serve it over HTTPS only.)

## 5. After the first deploy

- [ ] Sign in at `/admin`, change the temporary password.
- [ ] **Website settings** — confirm phones, WhatsApp, email, hours, address.
- [ ] **Projects** — replace the six sample projects with real ones (or untick “Sample”). Samples are `noindex` and left out of the sitemap.
- [ ] **Media library** — mark images you've confirmed as the studio's own work as *verified*; remove any that aren't.
- [ ] **Testimonials / Team** — add only verified client quotes and real profiles.
- [ ] Send a test enquiry from `/contact`; confirm it appears in **Leads** and the emails arrive.
- [ ] Review the Privacy Policy page with the studio.
- [ ] Submit `https://www.yourdomain/sitemap.xml` in Google Search Console; create/verify the Google Business Profile for Rajkot with the same name, phone and address as Website settings.

## Updating content

No redeploy is needed for content: every admin save invalidates the affected cached pages. Code changes deploy normally; schema changes ship as Prisma migrations and are applied with `npx prisma migrate deploy` (add it to the build or run it before promoting).

## Quality checks

```bash
npm run lint && npx tsc --noEmit && npm run build
node scripts/check-hydration.mjs <url>     # console / hydration errors on every page
node scripts/a11y-audit.mjs <url>          # axe-core WCAG 2.1 AA audit
node scripts/test-enquiry-api.mjs <url>    # enquiry API (writes + cleans test rows)
```

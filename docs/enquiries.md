# Enquiry system (Phase 5)

## Flow

1. **Form** — `src/components/enquiry/EnquiryForm.tsx` on `/contact#enquiry`. Validates in the browser with the same zod schema the server uses (`src/lib/enquiry/schema.ts`).
2. **API** — `POST /api/enquiries` (`src/app/api/enquiries/route.ts`):
   - same-origin, JSON-only, 16 KB body limit
   - server-side validation; phone normalised to E.164 (Indian numbers with/without +91/0, or any `+` international), email lower-cased
   - spam: hidden honeypot field, minimum fill time (2.5 s), link heuristics → answered with a fake success and **not stored**
   - rate limits: 3 / minute per IP (in memory, per instance) and 5 / hour per IP (database)
   - saves a `Lead` with a unique reference (`BHM-YYMMDD-XXXX`, IST date), consent text + version + timestamp, first-touch attribution (UTM, referrer, landing page), salted IP hash and user agent
   - responds immediately; notifications run afterwards via `after()`
3. **Notifications** — `src/lib/enquiry/notify.ts`: studio email (reply-to = customer) and a customer confirmation if an email was given. Each outcome is written to `LeadActivity` (`EMAIL_SENT` / `EMAIL_FAILED`), so the admin (Phase 6) shows what happened.
4. **Customer confirmation** — on screen: reference number, next steps, "Continue on WhatsApp" with the reference pre-filled.

Lead statuses: `NEW → CONTACTED → SITE_VISIT → QUOTATION → WON / LOST`. Follow-up notes and status changes are `LeadActivity` rows (managed in the Phase 6 admin).

## Configuration

All configuration is environment-based — see `.env.example`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `IP_HASH_SALT` | Secret for hashing client IPs |
| `STUDIO_NOTIFY_EMAIL` | Notification recipient (defaults to the public business email) |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `MAIL_FROM` | Outbound email. Unset → emails are logged to the server console |
| `NEXT_PUBLIC_BUSINESS_PHONE` / `NEXT_PUBLIC_WHATSAPP_NUMBER` / `NEXT_PUBLIC_BUSINESS_EMAIL` | Public contact overrides |

## Local database

```bash
# PostgreSQL 17 in Docker, bound to localhost only (password lives in .env.local)
docker start bhumi-postgres
npm run db:migrate      # apply / create migrations
npm run db:studio       # browse data
```

## Moving to Neon (or any hosted PostgreSQL)

1. Create a database and copy the **pooled** connection string (`…-pooler…?sslmode=require`).
2. Set `DATABASE_URL` in the hosting environment.
3. Run `npm run db:deploy` (applies `prisma/migrations` without generating new ones).

## Email (Gmail / Google Workspace)

Turn on 2-step verification for the sending account, create an **App Password**, then set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER=<address>`, `SMTP_PASS=<app password>`, `MAIL_FROM="Bhumi Interior Design <address>"`. A transactional provider (Resend, Postmark, SES — all offer SMTP) is more reliable for production.

## Deployment note — client IPs

Rate limiting uses `x-forwarded-for` / `x-real-ip`. On Vercel, Cloudflare and most managed hosts these are set by the platform. If you self-host, make sure your reverse proxy overwrites (not appends to) these headers, otherwise clients could spoof them.

## Tests

```bash
npm run test:enquiry -- http://localhost:3000   # 22 API checks against a running server + database
npm run test:form -- <screenshotDir> http://localhost:3000   # browser test of the form (desktop + mobile)
```

Test rows are tagged `ZZTEST` and deleted automatically.

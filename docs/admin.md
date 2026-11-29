# Admin (Phase 6)

`/admin` — sign-in required. Never indexed (`noindex` metadata).

## Accounts & roles

| Role | Can |
| --- | --- |
| **Owner** | Everything, including users |
| **Admin** | Leads (incl. assign + CSV export), projects, services, media, testimonials, team, website settings |
| **Staff** | Dashboard and leads (view, update status, add notes) |

- First owner: `npm run admin:create -- --email you@example.com --name "Your Name"` prints a one-time temporary password.
- Owners add users in **Users**; each new user gets a temporary password (shown once) and must choose their own at first sign-in.
- Deactivating a user or resetting their password signs them out everywhere. The studio always keeps at least one active owner, and owners can't remove their own access.

## Security

- Passwords: scrypt (Node built-in), per-user salt, parameters stored with the hash. Minimum 12 characters.
- Sessions: 256-bit random token in an `httpOnly`, `SameSite=Lax`, `Secure` (in production) cookie; only its SHA-256 is stored. 7-day lifetime, extended on activity.
- Brute force: after 5 failed attempts per email (or 20 per IP) in 15 minutes, sign-in is blocked for that window. Every attempt is recorded in `AuthEvent`. Unknown emails take the same time as wrong passwords.
- Every admin page **and** every Server Action checks the session and role itself; `proxy.ts` only does a fast "is there a cookie" redirect.
- Server Actions get Next.js's built-in origin check; the upload and enquiry route handlers check `Origin` explicitly.
- CSV export neutralises spreadsheet formula injection.

## Modules

- **Dashboard** — new / this-month / total enquiries, pipeline by status, latest enquiries, recent activity.
- **Leads** — filter by status, search (name, reference, phone, email, location), "assigned to me" / unassigned, pagination, CSV export. Lead page: call / WhatsApp / email shortcuts, status change with optional note, assignment, follow-up notes, full activity history (incl. email delivery), consent record and source.
- **Projects** — create, edit, publish/unpublish/archive, feature, order, cover + space-by-space gallery, case-study fields, SEO. "Sample" flag shows a badge and keeps the page out of search.
- **Services** — edit, reorder (the website follows this order), image + gallery, SEO.
- **Media library** — upload (resized to 2400 px, WebP, metadata stripped), alt text, caption, category, focus point, type, ownership (verified/unverified), camera-stamp flag. Images in use can't be deleted.
- **Testimonials** — shown on the homepage only when **published and verified** with the client.
- **Team** — published profiles appear on the About page.
- **Website settings** — business name, description, phones, WhatsApp, email, hours, address, social links, SEO defaults.

## How changes reach the website

Public pages are prerendered and read content through cached functions (`src/lib/data/content.ts`, `"use cache"` + `cacheLife("max")` + `cacheTag`). Every admin save calls `updateTag()` for the affected content (projects, services, media, settings, …), so the next visit renders fresh content — no rebuild or redeploy needed. Drafts and archived items are never returned to public pages.

## Media storage

- **Production:** Cloudflare R2 (S3-compatible) — set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL`. Without them, uploads are refused in production with a clear message (server disks on most hosts are temporary).
- **Development:** files go to `storage/uploads/` (git-ignored) and are served by `/uploads/[...path]`.
- Legacy library images (`public/media/legacy`) are part of the repo; deleting them in the admin removes the database record only.

## Content seeding

`npm run db:seed` loads the initial services, sample projects, media library and settings from `prisma/seed-data/`. It only creates missing records, so it never overwrites admin edits.

## Tests

```bash
# create a throwaway owner for the tests (delete it afterwards)
ADMIN_PASSWORD='<random>' npm run admin:create -- --email zztest-owner@bhumi.test --name "ZZTEST Owner"
TEST_ADMIN_PASSWORD='<same>' node scripts/test-admin.mjs http://localhost:3000          # 24 auth / roles / leads / settings checks
TEST_ADMIN_PASSWORD='<same>' node scripts/test-admin-content.mjs http://localhost:3000  # 12 CMS → public site checks
```

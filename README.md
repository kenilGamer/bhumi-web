# Bhumi Interior Design — website

Next.js (App Router) · TypeScript · Tailwind CSS v4 · Three.js / React Three Fiber · GSAP · Lenis · PostgreSQL / Prisma.

Design source of truth: [`DESIGN.md`](DESIGN.md) (AURA Architecture | Vision 01 tokens) + the Bhumi master brief.

## Run

```bash
npm install
cp .env.example .env.local   # fill DATABASE_URL + IP_HASH_SALT at minimum
docker start bhumi-postgres  # local PostgreSQL (see docs/enquiries.md)
npm run db:migrate
npm run db:seed              # initial content (safe to re-run)
npm run admin:create -- --email you@example.com --name "Your Name"
npm run dev                  # http://localhost:3000  ·  admin: /admin
npm run build && npm start
```

Internal design-system reference (not indexed): `/system`.

## Build phases

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Design system, navigation, homepage hero | **Done** |
| 2 | Three.js centrepiece, GSAP, Lenis | GSAP + Lenis **done**; hero uses the supplied pavilion render; opt-in Three.js "Explore in 3D" pending |
| 3 | Complete homepage + responsive layouts | **Done** |
| 4 | Projects, project detail, services, about (+ process, insights) | **Done** (sample project data) |
| 5 | Enquiry backend — PostgreSQL + Prisma | **Done** — see `docs/enquiries.md` |
| 6 | Admin dashboard + lead management | **Done** — see `docs/admin.md` |
| 7 | SEO, performance, accessibility, production testing | **Done** — see `docs/deployment.md` |

## Content & media

- Business details: `src/content/site.ts` (carried over from the old site — confirm before launch).
- Navigation: `src/content/navigation.ts`. Hero copy, concepts, scenes: `src/content/hero.ts`.
- Images are resolved by id through `src/content/media` — never by path in components.
  Legacy photos: edit `legacy-selection.json`, then `npm run media:import`.
- Services `src/content/services.ts`, projects `src/content/projects.ts` (**sample data**, flagged `sample: true`),
  studio/process/testimonials `src/content/studio.ts` (testimonials empty until verified), insights `src/content/insights.ts` (drafts).
- See `docs/asset-inventory.md`, `docs/security-notes.md`, `docs/enquiries.md`, `docs/admin.md` and `docs/deployment.md`.

## Explore in 3D

An opt-in, full-screen real-time model of the hero's concept pavilion ("Explore in 3D" button on the hero, or `/#explore`).
Three.js loads only when it opens; zone and lighting choices are shared with the hero.

- `src/components/explore/presets.ts` — all tuning: pavilion dimensions, camera view per zone, light rig per mood, orbit limits (unit tested).
- `PavilionModel.tsx` — procedural geometry (L plan, mitred shell wings, fluted oak ribs, glass, furniture). No external assets.
- `ExploreScene.tsx` — canvas, camera controls, lights, projected zone markers. `ExploreDialog.tsx` — trigger, dialog, controls, no-WebGL fallback.
- Always labelled "Concept model, simplified. Not a completed project."

## Scripts

- `npm run media:import` — import curated legacy photos (light correction, no retouching).
- `npm run shots -- http://localhost:3100 <outDir> /` — screenshots at 5 viewports + overflow check.
- `npm run smoke:hero -- <outDir>` — hero interaction smoke test (server on :3100).
- `npm run test:unit` — unit tests (`src/**/*.test.ts`).
- `npm run test:explore -- <outDir> <baseUrl>` — Explore in 3D smoke suite (WebGL via SwiftShader, screenshots to outDir).
- `npm run test:footer -- <outDir> <baseUrl>` — footer effects (wordmark rise, curtain, spotlight, focus).

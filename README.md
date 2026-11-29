# Bhumi Interior Design — website

Next.js (App Router) · TypeScript · Tailwind CSS v4 · Three.js / React Three Fiber · GSAP · Lenis · PostgreSQL / Prisma.

Design source of truth: [`DESIGN.md`](DESIGN.md) (AURA Architecture | Vision 01 tokens) + the Bhumi master brief.

## Run

```bash
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000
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
| 5 | Enquiry backend — PostgreSQL + Prisma | |
| 6 | Admin dashboard + lead management | |
| 7 | SEO, performance, accessibility, production testing | |

## Content & media

- Business details: `src/content/site.ts` (carried over from the old site — confirm before launch).
- Navigation: `src/content/navigation.ts`. Hero copy, concepts, scenes: `src/content/hero.ts`.
- Images are resolved by id through `src/content/media` — never by path in components.
  Legacy photos: edit `legacy-selection.json`, then `npm run media:import`.
- Services `src/content/services.ts`, projects `src/content/projects.ts` (**sample data**, flagged `sample: true`),
  studio/process/testimonials `src/content/studio.ts` (testimonials empty until verified), insights `src/content/insights.ts` (drafts).
- See `docs/asset-inventory.md` and `docs/security-notes.md`.

## Scripts

- `npm run media:import` — import curated legacy photos (light correction, no retouching).
- `npm run shots -- http://localhost:3100 <outDir> /` — screenshots at 5 viewports + overflow check.
- `npm run smoke:hero -- <outDir>` — hero interaction smoke test (server on :3100).

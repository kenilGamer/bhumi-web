# Asset inventory — legacy photo & video library

Source: `Bhumi-old/frontend/public/web` — 134 photographs (`img2 (1–134).jpg`) and 13 videos (`vid (1–13).mp4`).
Reviewed 2026-11-29 via labelled contact sheets (`scripts/contact-sheets.mjs`).

**Provenance of every item is unverified.** Nothing here may be presented as a completed Bhumi project until the studio confirms it.

## Summary

| Bucket | Count | Notes |
| --- | --- | --- |
| Usable — design renders (office) | 11 | Consistent 1600×1200 set of a corporate office. Strongest-quality images in the library. |
| Usable — site photographs | 29 | Completed interiors, mostly phone photos, 720–1600 px. |
| Usable with care — camera stamp | 6 | "Shot on Y30 / AI Quad Camera" or "Redmi Note 8 Pro" stamps. Kept as captured; prefer secondary placements. |
| Too small for web use | ~35 | ≤ 400 px long edge (e.g. 259×194, 225×225). |
| Phone screenshots | ~8 | Black bars / app UI (80, 86, 91, 92, 111, 113, 114, 52). |
| **Exclude — third-party marks** | 5+ | 73 ("AA DECOR"), 76 & 77 ("sakar"), 54 & 89 ("Adobe Spark"). Very likely not Bhumi's work. |
| Furniture product shots | ~12 | Sofas/beds in isolation (1, 28, 96, 97, 107, 130–134). Likely the related furniture business. |

## Imported (40) — `public/media/legacy/`, registry `src/content/media/`

Imported by `npm run media:import`: auto-orient, metadata stripped, ≤2400 px, mild uniform levels + −6 % saturation. No retouching, no watermark removal. Originals are untouched.

| Category | Ids (source number) |
| --- | --- |
| Commercial — office visualisation | office-render-* (51, 59, 60, 61, 62, 64, 65, 93, 95, 20, 21) |
| Commercial — cafe | cafe-slatted-01 (68), cafe-green-wall-01 (18, stamp) |
| Residential — bedrooms | 36, 37, 42, 126, 127, 124, 103, 41, 129; 10, 16, 11 (stamp) |
| Kitchens | 30, 6, 100, 24, 25 |
| Living / TV walls | 98, 39, 117, 2 |
| Joinery — doors, foyers, mandir, wardrobes | 110, 105, 5, 102, 50, 40 |

### Potential project groupings (to confirm with the studio)

- **office-visualisation** — 11 renders of one corporate office (cabins, open plan, lounge, corridor). Candidate for the first commercial case study, labelled *design visualisation*.
- **residence-monochrome** — 10, 11, 16 (+ 8, 108 ceiling): same camera and stamp date, black/white diagonal laminate theme.
- **residence-teal-kitchen** — 24, 25.
- **cafe-green-wall** — 18, 118 (duplicate, lower res), 88.

### Best candidates by placement

- Large/editorial (≥ 1600 px): office renders; 36, 37, 42, 30, 110, 105.
- Medium tiles: 126, 127, 124, 103, 100, 6, 50, 68.
- Avoid for large crops: anything < 1000 px; all stamped images.

Where no photograph is good enough for a placement (e.g. full-bleed hero imagery, team, studio), use clearly labelled placeholders until professional photography arrives.

## Videos (13)

All are vertical social clips (352×640 – 1078×1920, 17 s – 3 min).

| # | Res | Notes |
| --- | --- | --- |
| 1, 12 | 352×640, 368×656 | "Shree jay farnichar — call me …" text overlays. Not usable for Bhumi. |
| 9 | 720×1280 | "Site work done · Gandhinagar" overlay. |
| 2 | 1078×1920 | Highest resolution; handover in progress (workers, boxes, cables). |
| **8** | 720×1280, 60 s | **Clean walkthrough of a completed apartment. Used as the temporary "Studio Film"** (audio removed, re-encoded to 8.6 MB). |
| 3–7, 10, 11, 13 | ≤ 480 px wide | Low resolution; walkthrough fragments. |

## Brand assets

- `logo.png` — gold house + leaf, "BHUMI INTERIOR SOLUTION". Not carried over: it uses the old name and the gold palette the brief rules out. The new site uses a typographic wordmark + plan-view monogram (`src/components/brand/Logo.tsx`) until the studio supplies a final mark.

## Questions for the studio

1. Which of the 40 imported images are Bhumi's own work, and which projects do they belong to (name, location, year, area)?
2. Are the office renders Bhumi's designs, and was that office built?
3. Is "Bhumi Interior Solution" → "Bhumi Interior Design" a deliberate rename?
4. Relationship with Shree Jay Furniture — should furniture work appear on this site?

## Hero visual (supplied 2026-11-29)

- Source: `public/media/Warm Curved Glass Pavilion Interior.png` (1671×941, supplied by the studio; left untouched).
- The supplied alpha was a soft blob with the studio backdrop and floor reflections baked in, which smudged where the model crosses onto the ivory half. `scripts/matte_pavilion.py` (OpenCV GrabCut, seeded with a hand-traced outline) replaces **only the alpha channel** — no pixels are painted or retouched.
- Outputs: `assets/hero/pavilion-concept.png` (lossless master, 1524×810) and `public/media/hero/pavilion-concept.webp` (served via `next/image`).
- Presented on the site as a *concept visualisation, not a completed project*.
- At 2560 px wide screens the visual is upscaled slightly (~1.04×); a 2× source (≈3000 px wide) would make it crisp on 4K.

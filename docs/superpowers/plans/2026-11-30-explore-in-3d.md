# Explore in 3D Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an opt-in, full-screen, real-time Three.js model of the concept pavilion. It opens from the homepage hero, and its zones and lighting stay in sync with the hero.

**Architecture:**
- Pure data (camera views, light rigs, dimensions) lives in `presets.ts` and is unit-tested.
- R3F components (`PavilionModel`, `ExploreScene`) render from that data.
- `ExploreDialog` owns the trigger, the native `<dialog>`, the DOM controls and the fallback. It loads `ExploreScene` through `next/dynamic` (`ssr: false`) only after a click, so no Three.js code ships with the homepage.

**Tech Stack:**
- Next.js 16 App Router (client components)
- three 0.187, @react-three/fiber 9, @react-three/drei 10 (`CameraControls`, `ContactShadows`, `Environment` presets are NOT used: no network HDRs)
- playwright-core smoke scripts, and `node --test` through `tsx` for unit tests

**Spec:** `docs/superpowers/specs/2026-11-30-explore-in-3d-design.md`

## Global Constraints

- The caption text is exactly: `Concept model, simplified. Not a completed project.`
- The trigger label is exactly: `Explore in 3D`
- Zones come from `scenes` and moods from `lightings` in `src/content/hero.ts`. Materials use `pavilionMaterials[].color`. No new copy invents project facts.
- Device pixel ratio: `[1, 1.75]` by default, `[1, 1.25]` when `innerWidth < 768`.
- Load no external assets: no GLB and no remote HDR. The geometry is procedural.
- Home Lighthouse (mobile) must stay ≥ 99 and no Three.js chunk may load before the click.
- Use npm only. No git repo exists, so each "Commit" step is a checkpoint: run `npx tsc --noEmit && npm run lint`.
- Accessibility rules learned in Phase 7:
  - never hide content with `visibility` / `autoAlpha`;
  - every control is a real `<button>` with a visible label matching its accessible name.

## Review Focus

1. Opening and closing three times in a row must work every time. The `Canvas` unmounts on close, so there is no WebGL context leak. → Task 4 test `reopens three times`.
2. Loading `/#explore` opens the overlay. Closing it clears the hash, so a reload doesn't reopen it. → Task 4 test `hash opens and close clears it`.
3. With reduced motion, there is no auto-orbit, and a zone change jumps the camera instantly. → Task 4 test `reduced motion cuts`.
4. With no WebGL, the fallback (render plus zone list plus a note) appears without a crash. → Task 4 test `no-webgl fallback`.
5. The page behind must not scroll while the overlay is open (Lenis stopped, `overflow: hidden`), and scrolling resumes after close. → Task 4 test `page scroll locked`.

---

### Task 1: Presets (views, light rigs, dimensions)

**Files:**
- Create: `src/components/explore/presets.ts`
- Test: `src/components/explore/presets.test.ts`
- Modify: `package.json`, adding the script `"test:unit": "tsx --test src/**/*.test.ts"`

**Interfaces:**
- Produces:
  - `type Vec3 = [number, number, number]`
  - `type CameraView = { position: Vec3; target: Vec3 }`
  - `type LightRig = { background: string; sun: { position: Vec3; color: string; intensity: number }; ambient: number; lamp: number; emissive: number }`
  - `const OVERVIEW: CameraView`
  - `function zoneView(sceneId: string): CameraView` (falls back to `OVERVIEW` for an unknown id)
  - `function lightRig(lightingId: string): LightRig` (falls back to the first mood's rig for an unknown id)
  - `const PAVILION = { length: 12, depth: 6, height: 3.2, slab: 0.35, cornerRadius: 3, finCount: 22 }`, in metres, with its centre at the origin and the floor at y=0
  - `const LIMITS = { minDistance: 6, maxDistance: 24, minPolar: 0.35, maxPolar: 1.45 }`

- [ ] **Step 1: Write the failing tests** with `node:test` and `node:assert/strict`. Test names:
  - `every hero scene has a distinct view`: for each `scenes[i].id`, `zoneView(id)` is not `OVERVIEW`, and all 4 positions are pairwise different.
  - `views stay inside orbit limits`: for every view and for `OVERVIEW`, the distance from position to target is within `[LIMITS.minDistance, LIMITS.maxDistance]`, and the polar angle `acos((pos.y-target.y)/dist)` is within `[minPolar, maxPolar]`.
  - `every lighting mood has a rig, warmer moods have brighter lamps`:
    - `lightRig('evening').lamp > lightRig('golden').lamp > lightRig('day').lamp`;
    - `lightRig('day').sun.intensity > lightRig('evening').sun.intensity`.
  - `unknown ids fall back`: `zoneView('x') === OVERVIEW` and `lightRig('x')` deep-equals `lightRig(lightings[0].id)`.
- [ ] **Step 2: Run** `npm run test:unit`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement `presets.ts`.**
  - Zone targets sit at each zone's furniture group on the floor plan:
    - living: x≈-4;
    - dining: x≈0;
    - library: the back wall, z≈-2.4;
    - lounge: x≈+4.5.
  - Camera positions are about 7–9 m from their targets, at about 30° elevation.
  - Background colours for evening, golden and day: `#17191d`, `#3a2f27`, `#dfe3e6`.
- [ ] **Step 4: Run** `npm run test:unit`. Expected: 4 passing.
- [ ] **Step 5: Checkpoint** with `npx tsc --noEmit && npm run lint`.

### Task 2: PavilionModel (procedural geometry)

**Files:**
- Create: `src/components/explore/PavilionModel.tsx`

**Interfaces:**
- Consumes: `PAVILION`, `LightRig` (Task 1); `pavilionMaterials`, `scenes` (content).
- Produces: `function PavilionModel({ rig }: { rig: LightRig }): JSX.Element`, an R3F group.

Geometry:
- Floor slab and roof slab: `ExtrudeGeometry` from a rounded-rectangle `Shape` (`length`×`depth`, `cornerRadius`), using the travertine and lime plaster colours. The roof underside is white plaster.
- Glass wall: a single `ExtrudeGeometry` ring (the same outline, inset 0.15, thickness 0.03), using `MeshStandardMaterial({ color: '#cfe3e8', transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.1 })`. Don't use transmission.
- Fluted oak ends: `InstancedMesh` of `finCount` boxes (0.08×height×0.12) placed along both curved end arcs, in oak.
- Furniture, as boxes and cylinders in the spec's zone groups:
  - Living: sofa, rug, coffee table;
  - Dining: table plus 8 chairs, and a halo pendant (a `TorusGeometry` with emissive brass, `emissiveIntensity = rig.emissive`);
  - Library: shelving with 3 emissive strips (`rig.emissive`) and 2 planters;
  - Lounge: 2 olive armchairs and a floor lamp (`pointLight` intensity `rig.lamp`).
- Each zone group carries `name={scene.id}`.

- [ ] **Step 1: Write the failing check.** Add `scripts/smoke-explore.mjs` (it grows in Task 4). Assert that opening `/` and clicking `Explore in 3D` produces a `canvas` inside `dialog[open]`. Expected: FAIL now, because there is no trigger yet. Task 3 makes it pass. This task is checked visually in Task 3 Step 4.
- [ ] **Step 2: Implement `PavilionModel`** per the geometry above.
- [ ] **Step 3: Checkpoint** with `npx tsc --noEmit && npm run lint`.

### Task 3: ExploreScene and ExploreDialog wired into the hero

**Files:**
- Create: `src/components/explore/ExploreScene.tsx` (default export, for `next/dynamic`)
- Create: `src/components/explore/ExploreDialog.tsx`
- Create: `src/components/explore/webgl.ts`
- Modify: `src/components/hero/Hero.tsx:116-121`, rendering `<ExploreDialog />` inside the stage with `pointer-events-auto`. On desktop it sits below the centrepiece on the charcoal side, clear of the hotspots and `ModelStats`. On mobile it goes directly after the visual.

**Interfaces:**
- Consumes: `zoneView`, `lightRig`, `OVERVIEW`, `LIMITS` (Task 1); `PavilionModel` (Task 2); `useHeroState()`; `useLenis()` from `@/components/motion/SmoothScroll`; `prefersReducedMotion()` from `@/lib/gsap`.
- Produces:
  - `export default function ExploreScene(props: { sceneId: string | null; lightingId: string; reducedMotion: boolean; onSelectZone: (index: number) => void }): JSX.Element`
  - `export function hasWebGL(): boolean`
  - `export function ExploreDialog(): JSX.Element`
  - The test hooks are DOM attributes on the canvas wrapper:
    - `data-explore-camera`: camera position rounded to 1 decimal, joined with `,`, updated on CameraControls `rest` and after each transition;
    - `data-explore-lighting`: the current lighting id;
    - `data-explore-ready`: present after the first frame.

ExploreScene:
- `<Canvas dpr={…per constraints} camera={{ fov: 40 }} frameloop="always">`.
- `CameraControls`:
  - limits from `LIMITS`, with `truckSpeed = 0` (no pan);
  - `setLookAt(...view, !reducedMotion)` whenever `sceneId` changes; `sceneId = null` means `OVERVIEW`.
- Auto-orbit: `azimuthAngle += 0.06 * delta` in `useFrame` until the first `controlstart`. Skip it when `reducedMotion`.
- Lights from the rig: `hemisphereLight` intensity `rig.ambient`, plus a `directionalLight` sun with shadows (mapSize 1024).
- `color attach="background"` uses `rig.background`, and `ContactShadows` sits under the slab.
- Markers: drei `<Html>` buttons at each zone target (labelled `${index} ${title}`) call `onSelectZone`.

ExploreDialog:
- The trigger (cube icon plus `Explore in 3D`) prefetches on `pointerenter`/`focus` by calling the dynamic import's `preload`.
- Clicking does three things:
  - `setPaused(true)` on the hero;
  - `lenis?.stop()` and `document.documentElement.style.overflow = 'hidden'`;
  - `showModal()`.
- Inside the dialog:
  - a header with the caption (Global Constraints) and a close button (`aria-label="Close 3D view"`);
  - a zone list of 4 buttons with `aria-pressed`, driving `setScene` (the shared hero state);
  - a lighting radio group mirroring `HeroPanels`' `LightingOptions` pattern;
  - a visually-hidden description of the model.
- Close (`onClose`) reverses all three opening steps, removes `#explore` from the URL via `history.replaceState`, and returns focus to the trigger.
- The `Canvas` is rendered only while open, so it unmounts on close.
- If `!hasWebGL()`, show the hero render (`heroVisual`) plus the zone list and the note `3D isn't supported on this device — here is the visualisation instead.`
- On mount, if `location.hash === '#explore'`, open the dialog.

- [ ] **Step 1: Run** `node scripts/smoke-explore.mjs <outDir> http://localhost:3600` against a fresh build. Expected: FAIL (no trigger).
- [ ] **Step 2: Implement `webgl.ts`, `ExploreScene.tsx` and `ExploreDialog.tsx`, and wire the trigger into `Hero.tsx`.**
- [ ] **Step 3: Run** `npm run build`, restart the server on :3600, and re-run the smoke script. Expected: PASS (canvas inside `dialog[open]`).
- [ ] **Step 4: Visual check.** Screenshot the dialog at 1600×960 and 390×844 in each of the 3 moods (`scripts/screenshot.mjs`, or the smoke script's outDir). The model must read as the render's pavilion: a curved white shell, fins at the ends, glass and a warm interior. Tune `PAVILION` and the materials until it does.
- [ ] **Step 5: Checkpoint** with `npx tsc --noEmit && npm run lint && npm run test:unit`.

### Task 4: Behaviour tests, Review Focus and the regression battery

**Files:**
- Modify: `scripts/smoke-explore.mjs`
- Modify: `package.json`, adding the script `"test:explore": "node scripts/smoke-explore.mjs"`

**Interfaces:**
- Consumes: the `data-explore-*` attributes and labels from Task 3.

- [ ] **Step 1: Add the tests**, each printing `name: ok|FAIL` and exiting 1 on any FAIL:
  - `no three before click`:
    - record script responses until `networkidle` on `/`;
    - clicking the trigger must then load ≥ 1 new JS chunk whose body contains `WebGLRenderer`;
    - no chunk loaded before the click contains it.
  - `zone flies camera`: after `data-explore-ready`, click `02 Dining`. `data-explore-camera` must change within 3s, and the hero's active zone (`aria-pressed` hotspot) must become `02`.
  - `lighting relights`: choose `Daylight`. `data-explore-lighting === 'day'` and the canvas background pixel (sampled via `page.screenshot` clip at the top-left) is light (luminance > 180).
  - `reopens three times`: open and close ×3. Each open reaches `data-explore-ready`, there are no `pageerror` events, and focus returns to the trigger.
  - `hash opens and close clears it`: goto `/#explore` → `dialog[open]`. Press Escape → `location.hash === ''`.
  - `reduced motion cuts`: use the context `reducedMotion: 'reduce'`. After clicking `03 Library Wall`, `data-explore-camera` equals the final value within 300 ms, and there is no change over the next 1s (no auto-orbit).
  - `no-webgl fallback`: run Chrome with `--disable-gpu --disable-webgl --disable-software-rasterizer`. Opening shows the fallback note and the render image, with no `pageerror`.
  - `page scroll locked`: while the dialog is open, `mouse.wheel(0, 800)` leaves `scrollY` unchanged. After close, a wheel scroll changes it.
- [ ] **Step 2: Run** `npm run test:explore`. Expected: all ok. Fix the code (not the tests) for any FAIL.
- [ ] **Step 3: Run the regression battery** against :3600:
  - `node scripts/a11y-audit.mjs` → `0 violation groups`, with the dialog open as well: add an open-dialog pass to the audit for `/`;
  - `node scripts/check-hydration.mjs` → only the `/system` 404s;
  - `node scripts/smoke-hero.mjs <outDir> <base>` → no `false`, `errs: []`;
  - `npm run test:unit` → pass;
  - Lighthouse mobile `/` → performance ≥ 99, accessibility 100.
- [ ] **Step 4: Docs.**
  - Add a short "Explore in 3D" section to `README.md`, covering where the code lives and how to tune `presets.ts`.
  - Mark the spec `Status: built`.
- [ ] **Step 5: Checkpoint** with `npx tsc --noEmit && npm run lint`.

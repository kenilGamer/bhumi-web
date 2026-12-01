# Explore in 3D: design

Status: built (2026-11-30) — see plan ledger rulings for deviations (L-plan model, own projected markers)

## Intent

The brief asks for a genuine interactive 3D centrepiece and forbids passing off a static image as 3D. The hero currently shows the pavilion render, which is labelled as a concept visualisation. This feature adds a real, orbitable Three.js model of the same pavilion. It opens on request, so the render stays the fast default hero and visitors who want to explore can.

## Goals

- A real-time 3D model of the concept pavilion that visitors can rotate and zoom: a curved white shell, fluted oak ends, glass walls and a warm interior.
- It reuses the hero's existing data:
  - the 4 zones (`scenes`) become camera viewpoints with in-scene markers;
  - the 3 lighting moods (`lightings`) actually relight the scene;
  - the colours from `pavilionMaterials` drive the materials.
- The lighting and zone choices stay in sync with the hero (shared `HeroState`).
- No cost to the homepage. Three.js loads only when the visitor asks for it, and home Lighthouse stays at 99–100.

## Non-goals

- Photorealism, or matching the render pixel for pixel.
- A first-person walk-through.
- A material configurator (swapping finishes).
- A GLB/Blender asset pipeline.
- A separate `/explore` page.

## Anti-goals (failure even if it "works")

- Slowing the homepage or its LCP.
- Presenting the model as a completed Bhumi project.
- A canvas that keyboard and screen-reader users can't operate.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen by the user)** | Full-screen overlay opened from an "Explore in 3D" button | Zero homepage cost; the 3D code loads on click. One extra click to reach it. |
| B | Swap the render for the canvas inside the hero | Seamless, but cramped on mobile and every visitor pays the 3D cost. |
| C | Separate `/explore` page | Shareable and indexable, but a page jump away from the hero. |

## Design

### Trigger

- An "Explore in 3D" pill button (cube icon) anchored to the hero centrepiece, on the charcoal side near the scene controls.
- Hovering or focusing the button prefetches the 3D chunk; clicking opens the overlay.

### Overlay

- A native `<dialog>`, following the same pattern as `StudioFilm`, filling the viewport.
- While open, Lenis is paused and the page behind does not scroll.
- Esc or the close button closes it, and focus returns to the trigger.
- The 3D component loads via `next/dynamic` with `ssr: false`.
- The page also opens the overlay when the URL hash is `#explore`.

### Model

The model is procedural, built in code from simple geometry, with no external assets.

| Part | Build | Material and finish |
|---|---|---|
| Plan | Rounded, stadium-like footprint | — |
| Roof and floor | Extruded slabs | Lime plaster / white |
| Glass walls | Between the slabs | Transparent, lightly reflective (not transmission, for performance) |
| Fluted oak ends | Instanced vertical fins | Oak |
| Floor finish | Floor slab | Travertine |

Interior blocks, one group per zone:

| Zone | Contents |
|---|---|
| Living | Sofa, rug and coffee table |
| Dining | Oak table, 8 chairs and a halo pendant (emissive ring) |
| Library Wall | Oak shelving with emissive linear strips and planting |
| Reading Lounge | Two olive armchairs and a floor lamp |

Surroundings: a soft ground plane with contact shadows and a subtle environment for reflections.

### Interaction

- drei `CameraControls`:
  - damped orbit and zoom, with limits (no going under the floor, no pan);
  - a slow auto-orbit until the first interaction.
- Zone buttons (01–04), as both a side list and in-scene markers, fly the camera to preset views for each zone.
- The lighting mood control (Evening / Golden Hour / Daylight) changes:
  - the sun's direction, colour and intensity;
  - the sky/background colour;
  - interior lamp intensity and emissives.

### Labelling

The overlay carries the persistent caption "Concept model, simplified. Not a completed project."

### Accessibility

- All controls are real buttons outside the canvas.
- The canvas has a text description.
- Arrow keys orbit when the canvas has focus.
- With `prefers-reduced-motion`, there is no auto-orbit and the camera cuts between views instead of flying.

### Fallback

When WebGL is unavailable, the overlay shows the render with the zone list and says that 3D isn't supported on that device.

### Performance

- Device pixel ratio is capped at 1.75 (1.25 on small screens).
- Rendering pauses when the dialog is closed or the tab is hidden.
- The meshes are kept simple, so the scene should hold 60 fps on a mid-range laptop.

### Testing

- Extend `scripts/smoke-hero.mjs` to check that:
  - the overlay opens and a WebGL canvas renders;
  - a zone click moves the camera and a lighting change applies;
  - Esc closes the overlay and focus returns to the trigger.
- Re-run the axe audit, the hydration check and home Lighthouse.

## Left to the builder

- Exact proportions, fin count, furniture dimensions and camera presets, tuned visually against the render.
- Whether the in-scene markers use drei `<Html>` or sprites.
- Exact light values for each mood.

# SDD ledger — plan: docs/superpowers/plans/2026-11-30-explore-in-3d.md
Spec: docs/superpowers/specs/2026-11-30-explore-in-3d-design.md
Ruling: no git repository — worktree, commits and task-start/task-done scripts not applicable; checkpoints are `npx tsc --noEmit && npm run lint`, ledger kept by hand — cost if wrong: no per-task diff range for review (review uses file list instead).
Pre-flight: T2 consumes PAVILION/LightRig from T1 (match); T3 consumes zoneView/lightRig/OVERVIEW/LIMITS (T1) + PavilionModel (T2) (match); T4 consumes data-explore-* hooks from T3 (match). No conflicts.
Task 1: Ruling: added `zoneTarget(sceneId)` export beside the planned API — ExploreScene needs marker positions without reaching into view internals — cost if wrong: one extra export.
Task 1: complete (no git; tests: npm run test:unit → 4/4 pass; tsc + lint clean)
Task 2: Ruling: materials whose emissive follows the mood are rebuilt per mood (useMemo on rig.emissive) instead of mutated — React Compiler lint forbids mutating memoized values — cost if wrong: 2 material allocations per mood switch.
Task 2: complete (no git; tsc + lint clean; smoke-explore RED confirmed — trigger absent; visual check deferred to Task 3 Step 4 per plan)
Task 3: Ruling: hidden-tab pause relies on the browser's rAF throttling rather than custom visibility handling — rAF does not run in hidden tabs — cost if wrong: background GPU use in some embedded browsers.
Task 3: Ruling: in-scene markers are aria-hidden, tabIndex -1 mouse shortcuts; the zone list is the accessible control — avoids duplicate tab stops — cost if wrong: none for keyboard users (list covers it).
Task 3: Ruling: deep link also listens to hashchange so in-page #explore links open it — React lint forbids sync setState in effect; subscription form is cleaner — cost if wrong: none.
Task 3: Ruling: added cove-light ring, a living-area lamp and finCount 44 (from 22), raised ambient (0.75/0.95/1.4) after visual check — first render read too dark/grey vs the render; spec leaves values to builder — cost if wrong: aesthetic only.
Task 4: Ruling: replaced drei <Html> markers with DOM buttons projected per frame (MarkerProjector) — drei Html dropped the first marker and threw removeChild on unmount under React 19 (caught by 'four in-scene markers' and 'reopens three times') — cost if wrong: none; same behaviour, fewer React roots.
Task 4: Ruling: 'lighting relights' brightness is measured in the overview (sky in frame) instead of the dining view — the lowered dining camera (2.5 m, looks through the glass) shows mostly interior so the frame-mean gap fell to +31; the mood switch itself is unchanged — cost if wrong: none (still asserts data hook + >40 brightness gain).
Task 3: Ruling: rebuilt the model as the render's L plan (two mitred shell wings via clipping planes, fluted oak rib tubes at both open ends, mullioned glass, platform) instead of the plan's stadium — Step 4 visual check against the render (fallback screenshot) showed the stadium did not read as the render's pavilion; PAVILION constants changed shape accordingly (corner/reach/wing/shell/ribCount) and LIMITS.maxDistance 24→40 for portrait framing — cost if wrong: constants differ from plan text; tests unaffected.
Task 3: Ruling: portrait screens pull the camera back by min(2.2, aspect^-0.9) — model was clipped at 390px — cost if wrong: smaller model on phones.
Task 3: complete (no git; smoke-explore 'opens with a canvas' RED→GREEN; visual check desktop/mobile/3 moods done; tsc + lint + unit 4/4 clean)
Task 4: complete (no git; npm run test:explore → 13/13 ok; a11y audit incl. open dialog → 0 violation groups; hydration ok (only expected /system 404); smoke-hero errs []; smoke-footer ok; unit 4/4; Lighthouse / mobile perf 100 a11y 100; README + spec status updated)
Final review: fresh reviewer (opus) — 0 Critical, 2 Important, 6 Minor.
Final: fixed no error boundary (failed chunk / WebGL init replaced the homepage with the error screen) — 'chunk failure falls back' RED→GREEN, suite explore 15/15, unit 4/4, a11y 0, hydration ok.
Final: fixed Lenis cancelled touch swipes on the dialog's control rows while stopped (data-lenis-prevent on <dialog>) — 'zone row swipes on touch' RED→GREEN (test first corrected to include targetTouches, which Lenis reads), suite green.
Final: minor (deferred): shell customDepthMaterial clipping is inert (three copies clipShadows from the mesh material); no visible artefact — set clipShadows:true and drop depthA/depthB.
Final: minor (deferred): hero pause flag has other writers (hover/focus) that could resume autoplay under the open dialog and move the 3D camera.
Final: minor (deferred): clicking the already-selected zone does not re-fly the camera.
Final: minor (deferred): any canvas resize (devtools, rotation) resets the user's orbit to the current preset.
Final: minor (deferred): scroll lock restores html overflow to "" rather than the prior inline value.
Final: minor (deferred): in the no-WebGL fallback the zone/lighting controls stay visible but change nothing in view.
Final: Ruling: dialog inside the hero's [data-hero-fade] during the intro — top-layer <dialog> is rendered outside ancestor opacity/transform (CSS top layer); hash-open test passes — cost if wrong: dialog briefly faded on /#explore loads.
Final: Ruling: same-page <Link href="/#explore"> (pushState, no hashchange) would not open it — no such link exists; real <a href="#explore"> works — cost if wrong: a future Link needs onClick or a plain <a>.
Final: Ruling: Back button does not close the dialog — outside spec; Esc/close/backdrop do — cost if wrong: minor UX.
Final: Ruling: iOS Safari html overflow lock untested (no device) — Lenis stop + overflow hidden covers desktop/Android — cost if wrong: background may rubber-band on iOS.
Final: Ruling: aesthetic tuning (light values, portrait pull-back, camera presets) stands — spec leaves to builder.
Final: Ruling: no git repo, so finishing-a-development-branch (merge/PR) does not apply; ledger preserved as docs/superpowers/plans/2026-11-30-explore-in-3d-ledger.md before deleting the workspace — cost if wrong: none.

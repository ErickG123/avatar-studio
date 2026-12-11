# AF-03 implementation report

**Status: PASS** — Three.js rendering, camera and helper controls, selection, metrics, context-event recovery, resize/visibility handling, and GPU resource disposal are implemented and locally verified.

## Baseline

- AF-00, AF-01 and AF-02 implementation reports and essential gates passed.
- Installed `three` 0.187.0 (MIT) and `@types/three` 0.187.0, exact-pinned. `npm audit` remains clear.

## Implemented

- Framework-independent `SceneHost` owns scene, WebGLRenderer, PerspectiveCamera, OrbitControls, lights, ground plane, grid, axes and an explicitly named sample sphere.
- Rendering uses sRGB output, ACES filmic tone mapping, configurable PCF shadows, DPR capped at 2, ResizeObserver and a single RAF loop. Delta is clamped to 50 ms and rendering pauses when the tab is hidden.
- Four camera presets and Box3/sphere framing set camera near/far planes around scene content.
- Raycasting selects and highlights the sample object. Grid, axes and shadow toggles update in place.
- FPS/frame time derive from RAF timing; draw calls and triangle count come from `WebGLRenderer.info.render`. UI samples those values at 2 Hz to avoid triggering Angular rendering on every frame.
- Context lost stops RAF and announces recovery; restored resets renderer state, resizes and restarts. Failed WebGL initialization has a localized fallback message.
- Disposal cancels RAF, disconnects ResizeObserver, releases OrbitControls, removes event listeners and disposes scene geometries, materials and renderer.
- Actual browser capture: [AF-03-render-viewport.png](screenshots/AF-03-render-viewport.png).

## Files

- `src/app/engines/rendering/{scene-host.ts,rendering.model.ts}`.
- `src/app/features/viewport/scene-viewport.component.{ts,html,scss}` and dashboard integration.
- `public/i18n/{pt-BR,en}.json`, `e2e/foundation.spec.ts`, `package.json`, `package-lock.json`.
- `docs/specifications/SPEC-AF-03.md`, `docs/adr/0007-render-host.md`, architecture, traceability, pending work and README.

## Commands and results

| Command | Result |
|---|---|
| `npm ci` | PASS — 489 packages installed, 0 vulnerabilities |
| `npm run assets:verify` | PASS — 3 model bundles and 4 WASM files available offline |
| `npm run test:assets` | PASS — 2 integrity/provisioning tests |
| `npm run format:check` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS — 2 files, 4 tests |
| `npm run build` | PASS — dashboard's lazy chunk 583.44 kB raw / 119.98 kB estimated transfer |
| `npm run build:pages` | PASS |
| `npm run test:e2e` | PASS — 7 tests, including renderer controls/selection, metrics and context event recovery; axe zero violations |
| `npm run check:governance` | PASS — 19 checks |
| `npm audit --audit-level=moderate` | PASS — 0 vulnerabilities |

## Basic render profile

The browser test page snapshot reported approximately 120 FPS, 8.4 ms latest frame time, 5 draw calls, and 5,954 triangles for the sample sphere + floor + helpers at the 1280×800 desktop viewport. These are instantaneous host/browser readings, not a stable benchmark or a hardware performance guarantee. Performance comparisons are deferred to AF-21.

## Limitations and manual checks

- Context recovery is tested with dispatched DOM `webglcontextlost`/`webglcontextrestored` events. The local Chrome build exposes no `WEBGL_lose_context` extension, so a physical GPU context-loss cycle remains a manual check.
- Browser WebGL failure messaging is implemented but this host has WebGL enabled; the unsupported-device path was not exercised on physical hardware.
- The sample sphere is renderer fixture geometry, not the final avatar. No mascot image or derived model was loaded.
- Validate on a low-end integrated GPU, rotate/zoom in each camera preset, resize repeatedly, navigate away/back, and monitor that only one canvas remains. Actual GPU performance tuning belongs to AF-21.

## Next phase

AF-04 may proceed: define the canonical avatar, rig, and coordinate contracts before procedural character geometry.

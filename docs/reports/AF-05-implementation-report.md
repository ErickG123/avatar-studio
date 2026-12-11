# AF-05 implementation report

**Status: PASS COM RESSALVAS** — the full-body procedural avatar is generated locally at dashboard startup and the software gates pass. Manual visual acceptance remains open because the mascot needs review against the private source image.

## Baseline

- AF-00 through AF-04 reports and essential gates passed before this phase.
- AF-04 final validation completed with 8 E2E tests, 19 governance checks and zero npm audit vulnerabilities.
- Reference inspected locally at `referencias/mascote-original.png`. It depicts a waist-up stylized character with brown swept hair, blue eyes, white/cobalt armor, a tablet and an outdoor background. Image remains outside `public/` and is excluded by `.gitignore`.

## Implemented

- `createProceduralMascot()` constructs a named Three.js group from local geometry. The avatar is present on first dashboard render and needs no 3D model download, generator, Python, Blender, backend or paid API.
- Face modules include cranium, jaw, cheeks, eyes/irises/pupils, brows, nose, subtle smile, ears, swept brown crown and hair locks. Torso, shoulders, upper/forearms, glove palms/fingers/thumbs, articulated-looking waist/thighs/knees/shins and boots are separate named meshes.
- White armor, cobalt core/trim and dark joints carry the color identity. The tablet and roadside scene are omitted. Back shell, legs and boots are original extensions: those regions are not visible in the reference.
- `MascotParameters` configures finite seed, height in meters, shoulder width and head scale. Seed deterministically varies the cobalt tint. Invalid/non-positive dimensions throw `RangeError`.
- Mascot meshes join the existing SceneHost lifecycle, which disposes their geometries and materials on owner teardown.
- Browser screenshots captured by Playwright: [front](screenshots/AF-05-mascot-front.png), [side](screenshots/AF-05-mascot-side.png), [back](screenshots/AF-05-mascot-back.png), [three-quarter](screenshots/AF-05-mascot-three-quarter.png).

## Files

- `src/app/engines/avatar/procedural-mascot.model.ts`, `procedural-mascot.ts`, `procedural-mascot.spec.ts`.
- `src/app/engines/rendering/scene-host.ts`, `e2e/foundation.spec.ts`.
- `docs/specifications/SPEC-AF-05.md`, architecture overview, traceability, pending work, README and this report.

## Commands and results

| Command | Result |
|---|---|
| `npm run format:check` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS — 5 files, 14 tests |
| `npm run build` | PASS — dashboard lazy chunk 601.30 kB raw / 124.68 kB estimated transfer |
| `npm run build:pages` | PASS |
| `npm run test:e2e` | PASS — 9 tests, including four real camera-view screenshots; axe checks passed |
| `npm run check:governance` | PASS — 19 checks |
| `npm audit --audit-level=moderate` | PASS — zero vulnerabilities |

The E2E suite was rerun after adjusting the camera framing fallback. It again passed all 9 browser tests. The last full lint/typecheck/unit/build/governance/audit cycle preceded that camera-only change; E2E exercised and compiled the changed source through the Angular dev server.

## Limitations and manual checks

- Current assemblies are intentionally stylized and chunky, built from shaped ellipsoids, tubes and armor plates; they are not production sculpt topology, UV-textured assets, or skinned geometry. The front screenshot confirms face/hair/armor identity; manual proportions and likeness approval remains pending.
- The supplied reference is cropped at the waist and hides the rear/lower body, so no claim of unseen-region fidelity is made.
- Height scales the whole character. Head scale and shoulder width are currently engine parameters, not creator UI controls.
- The seed changes cobalt tint only; it does not randomize facial proportions or geometry, preserving stable identity.
- Manually compare the four captured views with the local reference, inspect hand/finger silhouette and armor intersections, and approve or tune the design before shipping user-facing artwork.

## Next phase

AF-06 may proceed: add articulated five-finger hand rigging and pose presets. Keep visual sign-off outstanding until a human reviews the local reference and new captures.

# AF-04 implementation report

**Status: PASS** — canonical avatar/rig contracts, explicit coordinate conversion, MediaPipe provider mappings, and a selectable local-pose debug panel are implemented. All local gates passed.

## Baseline

- AF-00 through AF-03 reports and essential gates passed. AF-03 left the Three.js renderer active and the Rig Lab route unavailable.
- No new package dependency was required. Clean install used the existing pinned dependency set: 489 packages installed, zero audit vulnerabilities.

## Implemented

- `avatar.model.ts` defines avatar definition/instance/source, provider interface/options, rig/capabilities, bone/expression IDs, bone pose, asset manifest, coordinate frames/transforms, and the `AvatarRigAdapter` lifecycle interface.
- `createCanonicalRig()` produces 55 unique bones: root, hips/spine/chest/neck/head, bilateral shoulders/arms/hands, legs/feet/toes, 30 finger-chain bones, eyes and optional jaw. Thumb chains contain metacarpal/proximal/distal bones.
- Every bone carries rest pose, local longitudinal/flexion/abduction/twist axes and rotation limits. `validateRig()` detects cycles, duplicate IDs, missing parents, invalid root count, non-finite fields, non-unit quaternions/axes and invalid limits. `createNeutralPose()` is deterministic.
- `coordinate-adapter.ts` maps position/quaternion data between named frames through explicit translation, rotation and scale. It rejects invalid, zero-scale and same-frame inputs. It does not infer a VRM convention.
- Provider maps identify MediaPipe Pose's landmark indexes; Hand's landmark indexes split by returned left/right handedness; and Face Landmarker blendshape names to canonical expression IDs. Every map records omitted canonical channels.
- `/rig-lab` is active. Its front-view SVG is built from domain hierarchy data, selects bones by keyboard/pointer, edits local Z rotations within declared limits, and restores the neutral pose. The component imports no Three.js types.
- Actual browser capture: [AF-04-canonical-rig.png](screenshots/AF-04-canonical-rig.png).

## Files

- `src/app/engines/avatar/{avatar.model.ts,canonical-rig.ts,coordinate-adapter.ts,provider-mappings.model.ts,provider-mappings.ts}` and engine specs.
- `src/app/features/rig-lab/{rig-debug.model.ts,rig-lab-page.component.ts,rig-lab-page.component.html,rig-lab-page.component.scss}`.
- `src/app/app.routes.ts`, `public/i18n/{pt-BR,en}.json`, `e2e/foundation.spec.ts`, README.
- `docs/specifications/SPEC-AF-04.md`, `docs/adr/0008-canonical-rig-coordinate-frames.md`, architecture, traceability, pending work and this report.

## Commands and results

| Command | Result |
|---|---|
| `npm ci` | PASS — 489 packages installed, 0 vulnerabilities |
| `npm run assets:verify` | PASS — 3 models and 4 WASM files still available locally |
| `npm run test:assets` | PASS — 2 provisioning/integrity tests |
| `npm run format:check` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS — 4 files, 12 tests |
| `npm run build` | PASS — Rig Lab lazy chunk 13.57 kB raw / 4.21 kB estimated transfer |
| `npm run build:pages` | PASS |
| `npm run test:e2e` | PASS — 8 browser tests; Rig Lab keyboard/pointer rotation and axe pass |
| `npm run check:governance` | PASS — 19 repository checks |
| `npm audit --audit-level=moderate` | PASS — 0 vulnerabilities |

## Limitations and manual checks

- Rig Lab uses an SVG front projection of the domain rig, not a skinned Three.js skeleton. This keeps domain state decoupled from renderer internals; a renderer adapter can consume the canonical contract in later phases.
- VRM import and a VRM-specific coordinate adapter are not implemented. Imported provider conventions must be explicitly converted before they can enter canonical pose state.
- Provider mappings describe MediaPipe output channels and handedness; runtime inference/retargeting begins in later AF phases. No webcam or tracking data is read here.
- Manually open `/rig-lab`, select a hand/leg bone, rotate it, confirm descendants move in the diagram, restore the neutral pose, and verify the selected local angle returns to zero.

## Next phase

AF-05 may proceed to construct the first deterministic procedural mascot from the local reference. The source image remains private and is not a texture or an external-service input.

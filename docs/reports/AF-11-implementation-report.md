# AF-11 implementation report

**Status: PASS COM RESSALVAS** — local worker inference starts, emits frame metrics, and stops cleanly in Chromium with synthetic camera media. Real one/two-hand landmarks still need an authorized fixture or manual webcam validation.

## Delivered

- Added typed hand tracking frames, thresholds, detections, worker messages, 21-landmark topology, validation and deterministic nearest-wrist temporal association under `src/app/engines/tracking`.
- Added a dedicated local HandLandmarker worker using the provisioned same-origin model/WASM assets, CPU delegate, VIDEO mode and two-hand limit.
- Fixed module-worker WASM initialization by selecting MediaPipe's module WASM fileset (`forVisionTasks(basePath, true)`) and passing a base path without a trailing slash. The classic loader ran in a module worker without setting `ModuleFactory`.
- Added local camera start/stop, configurable thresholds, mirrored video/overlay, metrics and preserved manual hand pose controls to `/hand-lab`.
- Updated PT-BR and English copy to describe explicit local tracking and privacy behavior.
- Added three synthetic engine tests. Existing hand lab E2E copy was updated for the new camera-first UI.

## Verification actually run

| Command | Result |
| --- | --- |
| `npm run format` | PASS |
| `npm run format:check` | PASS |
| `npm run lint` | PASS after removing an unused type import |
| `npm run typecheck` | PASS after tightening the handedness type and validating provider labels |
| `npm test` | PASS — 9 files, 27 tests |
| `npm run build` | PASS — worker chunk emitted |
| `npx playwright test -g 'hand tracking starts on request'` | PASS — local model ready, fake camera frames processed, 0 hands reported, stop returned to idle and hid video |
| `npm run test:e2e` prior suite | PASS — 13 passed before adding the AF-11 integration test |
| `npm run check:governance` | PASS — 19 documents/workflows and repository policies checked |
| `npm run assets:verify` | PASS — 3 pinned models and 4 local WASM files |
| `npm run test:assets` | PASS — 2 tests |
| `npm audit --audit-level=moderate` | PASS — 0 vulnerabilities |

An earlier integration attempt exposed `ModuleFactory not set` after loading the classic WASM loader into an ES module worker. Selecting the module WASM fileset fixed it. The successful E2E captured `docs/reports/screenshots/AF-11-hand-tracking.png`; it shows initialized local inference over synthetic media and zero detected hands.

## Limitations and follow-up

The fake camera provides no authorized hand fixture, so detections of one and two hands require an approved fixture or manual webcam validation. Physical camera, crossed hands, GPU delegate, overlay alignment on varied aspect ratios, and base-href deployment remain pending. Camera and image data remain local by design.

## Manual validation

Run `npm run assets:prepare`, open `/hand-lab`, grant camera access only after clicking Start, test 0/1/2 hands and crossed hands, change each threshold, toggle mirroring, verify 21 joints/connection alignment, then stop and confirm the camera indicator turns off. Also test denial and reload/teardown.

## Next phase

AF-12 may proceed. Human hand-count and physical webcam validation remain follow-up items.

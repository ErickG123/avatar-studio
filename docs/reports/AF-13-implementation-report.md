# AF-13 implementation report

**Status: PASS COM RESSALVAS** — local FaceLandmarker worker now feeds validated expression, gaze, and head pose into the procedural mascot preview. Software behavior is verified with synthetic inputs and fake camera media; physical facial tracking remains for manual validation.

## Delivered

- Added typed face worker/sample contracts and `FaceRetargetingSession` in the pure avatar engine.
- Added finite/range/duplicate category validation, bounded canonical channel mapping, neutral expression offsets, head-reference calibration, quaternion checks, approximate gaze mapping, temporal filtering, loss hold, and eased reacquisition.
- Added a module worker that loads same-origin local WASM and the provisioned FaceLandmarker model, uses CPU VIDEO inference, transfers one bitmap at a time, and closes every bitmap.
- Connected Face Lab to explicit camera start/stop, model/inference/camera status, metrics, calibration, sensitivity controls, local video, and a live procedural mascot preview through `SceneHost`.
- Added PT-BR/EN UI, domain tests, and E2E coverage for opt-in camera lifecycle, local inference readiness, preview, controls, and cleanup.
- Screenshot: [AF-13-face-tracking.png](screenshots/AF-13-face-tracking.png).

## Verification

| Command | Result |
| --- | --- |
| `npm run format` | PASS |
| `npm run format:check` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS — 11 files, 38 tests |
| `npm run build` | PASS |
| `npm run build:pages` | PASS |
| `npm run test:e2e` | PASS — 16 browser tests; initial selector assertions were corrected before the full run |
| `npm run check:governance` | PASS — 19 documents/workflows, architecture boundaries, privacy and dependency policies |
| `npm run assets:verify` | PASS — 3 pinned models and 4 local WASM files |
| `npm run test:assets` | PASS — 2 integrity/repair tests |
| `npm audit --audit-level=moderate` | PASS — 0 vulnerabilities |

## Limitations and manual checklist

Playwright fake media uses a synthetic pattern and detects zero faces. This proves local model startup and teardown, not a real face sample. Validate blink, smile, jaw, brows, gaze, head axes, calibration, loss/reacquisition, camera denial, and multiple lighting/face angles on a physical webcam. The eye direction and head mapping are explicitly approximate; only the primary face is tracked. Three.js transformation matrix interpretation assumes column-major data and needs live orientation verification. Face animation currently acts through procedural transform proxies and is not exported as mesh morph targets.

## Next phase

AF-14 is body-pose tracking and inverse kinematics. Keep face capture optional and local; do not mark the human-camera checklist complete from synthetic input.

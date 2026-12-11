# AF-15 implementation report

**Status: PASS COM RESSALVAS** — added a pure timestamp scheduler, lifecycle controller and camera-free replay studio with measured replay metrics. Current hand/face/pose workers remain owned by their individual labs and are not yet connected into this shared scheduler pipeline.

## Delivered

- Added typed profiles and `MotionFrame`/metrics contracts. Profiles explicitly list sources and scheduling priority, with hands first for upper-body/complete.
- Added `MotionScheduler` with configurable bounded validity window, out-of-order/profile result drops, stale channel reporting, independent camera/render/tracking timestamp rates, inference p50/p95, and estimated result age at render.
- Added cancellable initialization, pause/resume/stop lifecycle, idempotent resource disposal and avatar/profile calibration key reset in `MotionSessionController`.
- Replaced Motion Studio placeholder with PT-BR/EN profile controls and deterministic camera-free replay, status, and pipeline metrics. The UI describes replay metrics and the limitation that tracker workers have not yet been wired here.
- Added scheduler/lifecycle tests and Playwright replay coverage; screenshot [AF-15-motion-studio.png](screenshots/AF-15-motion-studio.png).

## Verification

| Command | Result |
| --- | --- |
| `npm run format` | PASS |
| `npm run format:check` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS — 13 files, 46 tests |
| `npm run build` | PASS |
| `npm run build:pages` | PASS |
| `npx playwright test -g "motion studio replays"` | PASS — camera-free replay, profile selection, pause/stop |
| `npm run test:e2e` | PASS — 18 browser tests |
| `npm run check:governance` | PASS — 19 documents/workflows, architecture/privacy/dependency policies |
| `npm run assets:verify` | PASS — 3 pinned models and 4 WASM files |
| `npm run test:assets` | PASS — 2 integrity/repair tests |
| `npm audit --audit-level=moderate` | PASS — 0 vulnerabilities |

## Limitations and manual checklist

Replay values are derived from fixture tick timestamps and deterministic inference durations; they do not represent physical camera measurements. Camera FPS is 0 in replay. The unified scheduler currently lacks adapters to the separate worker pipelines, shared avatar rendering, full recovery/fallback strategy and live mode. Connect those adapters without creating duplicate workers or pipelines on route changes. Verify camera/tracking/render timestamp alignment and scheduler backpressure under a live device; keep estimated result age labeled as an estimate, not sensor-to-photon latency.

## Next phase

AF-16 is the next phase in the prompt sequence. Preserve the AF-15 controller as the single ownership boundary when integrating live capture and render feedback.

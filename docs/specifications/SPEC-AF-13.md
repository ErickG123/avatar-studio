# SPEC-AF-13 — Local face tracking and avatar retargeting

## Goal

Connect explicit local camera capture to MediaPipe FaceLandmarker in an isolated module worker and retarget validated face results to the procedural mascot.

## Architecture

- Keep face category validation, calibration, channel mapping, head rotation validation, smoothing, and loss/reacquisition in the pure `engines/avatar` layer.
- Keep model setup, transferable frame lifecycle, and inference in a same-origin worker. Load local provisioned WASM/model assets only.
- Keep camera access opt-in, one inference frame in flight, and teardown explicit. Do not store or transmit video or face results.
- Keep the Angular Face Lab responsible for controls, metrics, translated status, and applying the typed pose through `SceneHost`.
- Treat head transformation matrices as column-major Three.js matrices; reject malformed, non-finite, singular, or implausibly scaled values before decomposition.
- Map only available canonical blendshape names. Missing categories are neutral; calibration subtracts neutral category offsets and stores a head reference rotation.

## Acceptance criteria

- Camera remains idle until explicit start; local CPU inference runs in a worker using local assets and can stop cleanly.
- Face categories map to bounded blink, smile/frown, brow, jaw, pucker/viseme, approximate gaze, and head rotation channels.
- Neutral calibration, expression/head sensitivity, smoothing, loss hold, neutral reacquisition, and invalid input handling are covered by deterministic unit tests.
- Face Lab shows camera/inference state, metrics, local video, and the procedural avatar. No tracking result is persisted.
- PT-BR/EN labels and accessible controls are available; browser tests cover explicit start, local model readiness, UI state, and stop.

## Evidence and limitations

See `../reports/AF-13-implementation-report.md`. Synthetic camera produces no face; live facial-expression/head motion and matrix coordinate convention still require manual webcam validation.

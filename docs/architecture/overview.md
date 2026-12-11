# Architecture overview

## Runtime boundaries

```text
Angular standalone shell (core, shared, feature routes)
               │
               ├── Transloco locale and appearance services
               ├── Feature pages and explicit unavailable placeholders
               ▼
Framework-independent engines (avatar, geometry, rigging,
rendering, tracking, retargeting, expressions, audio, recording)
               │
               ▼
       Browser APIs / provisioned local assets
```

Features coordinate UI and browser lifecycle. Pure algorithms live under `src/app/engines` and may not import Angular. Local processing is the default for reference assets and future tracking data. AF-00/01 use Angular 22's zoneless default with no `zone.js` dependency.

## Local vision assets (AF-02)

`@mediapipe/tasks-vision` is exact-pinned in `package.json`. `scripts/assets-manifest.json` records the four WASM files and three model bundles, immutable Google Storage URLs, license notes, byte counts, and SHA-256 integrity pins. `npm run assets:prepare` copies assets into Git-ignored `public/assets/vision/`; `npm run assets:verify` gates builds/CI. Browser URLs resolve against `document.baseURI`, including the Pages subdirectory base. No inference integration or camera permission exists yet; these optional assets do not participate in procedural generation. See ADR-0006 and SPEC-AF-02.

## Renderer lifecycle (AF-03)

The framework-independent `src/app/engines/rendering/scene-host.ts` owns the scene, camera, OrbitControls, WebGLRenderer, RAF, ResizeObserver, context and visibility listeners, and GPU disposal. The dashboard's `SceneViewportComponent` owns localized controls and Signals. Renderer FPS/frame time and `WebGLRenderer.info` counters are actual render values. WebGL loss and no-WebGL states are explicit. See ADR-0007 and SPEC-AF-03.

## Avatar and coordinate contracts (AF-04)

`src/app/engines/avatar/*.model.ts` defines domain-only avatar, instance, rig, pose, expression, provider, asset and coordinate-frame contracts. `canonical-rig.ts` constructs and validates the deterministic humanoid hierarchy; `provider-mappings.ts` describes MediaPipe pose and 21-point hand indices on both sides plus face blendshape names; `coordinate-adapter.ts` converts poses through explicit transforms. The Rig Lab shows a selectable domain skeleton and local rotation values. VRM/provider axes require a declared adapter before entering the canonical rig. See ADR-0008 and SPEC-AF-04.

## Procedural mascot (AF-05)

`src/app/engines/avatar/procedural-mascot.ts` composes reusable geometry, PBR material, head, face, hair, torso and limb generators. The stylized mascot has a tapered face, expressive blue eyes, swept extruded brown quiff, cobalt chest inlay, rounded white armor and rig-named limb/finger groups. Height, shoulder width, head scale, eye scale, hair volume and seed remain configurable. The private reference is visual guidance only, never a texture or runtime asset. Current meshes remain rigid primitives with bone-ready named groups, not a weighted skinned character. See SPEC-AF-05 and the refinement report.

## Hand rig contracts (AF-06)

`hand-rigging.ts` defines bilateral five-finger/three-joint pose contracts, six deterministic pose presets, per-finger bounded curl editing and normalized nearest-influence weight data. `/hand-lab` exposes localized manual sliders without requesting camera access. The current stage does not yet bind skin weights to a deforming Three.js hand mesh; see SPEC-AF-06.

## Procedural expressions (AF-07)

`facial-expressions.ts` clamps and composes weighted channels, resolves smile/frown conflicts, normalizes concurrent visemes and bounds gaze. `applyFacialPose()` adapts expressions to the current named face meshes using local transforms. `/face-lab` exposes localized manual controls and the procedural avatar preview; see SPEC-AF-07.

## Recipes and local library (AF-08)

`avatar-recipes.ts` validates and serializes schema-v1 parameter recipes and provides bounded edit history. `AvatarLibraryStore` persists recipe JSON in same-device IndexedDB. `/creator` and `/avatars` expose recipe editing, import/export, search, pagination and duplicate/delete actions. Recipes are not Three.js object graphs; their fields are not yet connected to renderer preview. See SPEC-AF-08.

## Local model interchange (AF-09)

`avatar-io.ts` exports local Three.js groups as binary GLB and imports local GLB/VRM using GLTFLoader with VRMLoaderPlugin. Import checks GLB v2 structure, file size and external URIs before parse; no model URI is fetched automatically. Imported resources have explicit disposal. GLB export does not claim VRM extensions, and imported models are not yet installed into the active viewport. See SPEC-AF-09.

## Camera lifecycle (AF-10)

`CameraCaptureService` owns one explicitly requested video stream, device settings, frame callback, visibility/track-ended handling and teardown. `/camera` displays local-only preview; CSS mirroring affects display only. No audio, recording, storage or external frame transfer occurs. Playwright uses synthetic Chromium video. See SPEC-AF-10.

## Local hand tracking (AF-11)

`/hand-lab` owns explicit camera orchestration and a dedicated worker. The worker uses locally provisioned MediaPipe module-WASM assets and returns timestamped normalized/world landmarks. Pure payload validation and nearest-wrist temporal association live in `src/app/engines/tracking`. The worker currently selects CPU. Synthetic-camera E2E verifies initialization, local inference, and stop cleanup; human hand counts and physical camera behavior remain manual validation. See SPEC-AF-11 and the AF-11 implementation report.

## Hand retargeting (AF-12)

`HandRetargetingSession` builds a palm basis, maps finger flexion/abduction to canonical local bone quaternions, and filters wrist/finger motion with neutral calibration and loss recovery. Parent-rest inverse is applied for wrist orientation. `/hand-lab` lays the local camera overlay beside a disposable procedural Three.js hand preview. This preview does not deform the mascot mesh or imported VRM. See SPEC-AF-12 and the AF-12 report.

## Face tracking and retargeting (AF-13)

`/face-lab` loads the local FaceLandmarker model in a module worker only after explicit camera start. One transferable frame is processed at a time and bitmaps are closed on worker completion. `FaceRetargetingSession` validates optional blendshape categories and transformation matrices, calibrates neutral offsets/head orientation, maps available categories to bounded face channels, estimates gaze approximately, and smooths loss/reacquisition. `SceneHost.setFacialPose()` applies the result to the procedural mascot. Results remain in memory and are not persisted. Physical webcam and matrix-axis validation remain outstanding; see SPEC-AF-13 and its report.

## Body pose and IK (AF-14)

`/pose-lab` uses a local PoseLandmarker CPU module worker after an explicit camera action. `body-pose.ts` validates normalized landmarks, applies a documented mirrored Y-up mapping, and solves two-bone IK with a pole vector and clamped reach. The lab overlays the actual provider landmarks, defaults to seated upper body, and labels full-body experimental. Current procedural mascot parts are not skinned, so IK is computed and reported without claiming avatar deformation. Pose/Hand fusion and physical webcam validation remain follow-up; see SPEC-AF-14 and its report.

## Motion scheduler and replay (AF-15)

`MotionScheduler` aligns source observations against render timestamps, expires channels outside a bounded validity window, rejects out-of-order samples, and computes FPS, p50/p95 inference, dropped samples and estimated result age from supplied timestamps. `MotionSessionController` owns start/cancel/pause/stop and calibration-key invalidation. `/motion-studio` runs deterministic camera-free profile replay. Existing face/hand/pose workers are still independently owned by their labs; shared live tracker adapters and renderer connection are pending. See SPEC-AF-15 and its report.

## Motion recording and timeline (AF-19)

`MotionRecording` schema v1 stores local relative pose timestamps, normalized bone quaternions, expression weights, events and minimal calibration metadata. Pure validation, shortest-path quaternion SLERP, interpolation and trim-copy algorithms live under `engines/recording`; IndexedDB stores chunked sessions and exposes interrupted sessions for recovery. `/recordings` currently samples explicitly edited manual pose controls at 10 Hz, bounds sessions to 5 minutes/50 MB, and supports deterministic timeline playback/seek, loop, speed, trim-copy and JSON import/export. Camera frames/audio are not recorded. Live AF-15 source adapters and a skinned avatar playback target remain pending.

## Gesture engine and bindings (AF-16)

`GestureRecognizer` classifies normalized 21-point hand samples using palm-relative finger extension and pinch distance. It emits begin/update/end, observes dwell/cooldown and cancels on lost tracking; wave requires temporal wrist motion. `/gestures-lab` replays synthetic samples and edits a versioned local binding list restricted to application action types. Bindings default disabled. Runtime dispatch into AF-15 and physical false-positive validation are pending; see SPEC-AF-16 and its report.

## Local audio analysis (AF-17)

`analyzeAudioSamples` is a framework-independent RMS/gate/envelope processor with an approximate frequency-based mouth-shape heuristic. `/audio-lab` requests microphone access only after an explicit action, creates no speaker output path, and disposes microphone tracks and AudioContext on stop. The lab currently previews a 2D mouth response; face/audio priority and jaw morph integration are pending. Heuristic shapes are not phoneme recognition.

## Scene Studio (AF-18)

`SceneRecipe` schema v1 defines named local camera, framing, background and effect values, validated before use and persisted in a separate IndexedDB store. `/scenes` renders the procedural mascot on a transparent WebGL canvas over local CSS stages, with chroma and checkerboard previews, optional local image backgrounds, reduced-motion-aware effects and fullscreen presentation. Imported object URLs are revoked on replacement, clear and route teardown. Live tracker composition remains a future shared-pipeline task.

## Application shell

The root route lazy-loads the studio shell and its child routes. Dashboard is the only active workspace in AF-01; future workspaces render an explicit localized phase placeholder. Transloco loads PT-BR and English JSON from same-origin `public/i18n`; no translation CDN is used. Theme defaults to dark and remembers a user-selected theme through browser localStorage when available.

## Repository directories

- `src/app/core`: shared startup, translation and appearance services.
- `src/app/engines`: framework-independent algorithm domains.
- `src/app/features`: lazy route UI and orchestration.
- `docs`: specifications, ADRs, architecture, reports, audits, traceability, and backlog.
- `.agents`: repository rules, skills, and SDD workflow.

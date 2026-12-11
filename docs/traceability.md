# Traceability matrix

| Requirement | Evidence | State |
|---|---|---|
| AF00-01 Angular 22 standalone strict SCSS router | `package.json`, `angular.json`, `tsconfig*.json`, `src/app` | PASS |
| AF00-02 zoneless, no zone.js | Angular 22 default, `src/main.ts`, package scan | PASS |
| AF00-03 engines/features separation | `src/app/engines`, `src/app/features`, checker | PASS |
| AF00-04 predictable scripts | `package.json` | PASS |
| AF00-05 clean install + resolved lockfile | `package-lock.json` | PASS — `npm ci` |
| AF00-06 validation/release workflows | `.github/workflows/*.yml` | PASS — configured, not run remotely |
| AF00-07 SDD docs and rules | `docs/**`, `.agents/**`, root `AGENTS.md` | PASS |
| AF00-08 private reference excluded | `.gitignore`, `public/`, checker | PASS |
| AF00-09 automated governance checks | `scripts/check-governance.mjs` | PASS |
| AF00-10 no prohibited deps/services | manifest and audit | PASS — zero vulnerabilities |
| AF01-01 lazy shell routes | `src/app/app.routes.ts`, shell nav | PASS — browser route checks |
| AF01-02 explicit unavailable feature pages | shared unavailable component and route data | PASS — all 11 checked |
| AF01-03 toolbar, workspace, inspector, timeline | studio shell template | PASS — rendered E2E |
| AF01-04 tokens and both themes | `src/styles.scss`, shell SCSS, theme service | PASS — dark/light axe |
| AF01-05 PrimeIcons with accessible names | shell nav/actions and PrimeIcons CSS | PASS — axe |
| AF01-06 Transloco PT-BR/EN | `public/i18n/*`, locale service | PASS — switching E2E |
| AF01-07 keyboard operation and shortcuts | shell handlers, `docs/shortcuts.md` | PASS — E2E |
| AF01-08 target desktop widths | E2E viewport assertions | PASS — 1024×768, 1920×1080 |
| AF01-09 no fake metrics | dashboard/placeholder copy; no metric values | PASS |
| AF01-10 automated shell/a11y behavior | `e2e/foundation.spec.ts` | PASS — 5 browser tests, axe zero violations |
| AF02-01 pinned runtime and model manifest | `scripts/assets-manifest.json`, `package.json` | PASS — exact package and immutable model paths |
| AF02-02 idempotent integrity-checked provisioning | `scripts/assets.mjs`, `scripts/assets.test.mjs` | PASS — reuse, corruption, repair and missing-file tests |
| AF02-03 local WASM resolution | `scripts/assets.mjs`, `public/assets/vision/` | PASS — exact installed package filenames |
| AF02-04 offline runtime assets and subdirectory base | `public/assets/vision/`, `asset-url.spec.ts` | PASS — same-origin, base-relative URL test |
| AF02-05 CI missing/corrupt asset gate | `.github/workflows/validate.yml`, `assets:verify` | PASS — actionable missing-file error |
| AF17-01 explicit local microphone permission | Audio Lab `start`, browser `getUserMedia` | PASS — E2E page-load check and explicit button; physical permission test pending |
| AF17-02 RMS, gate, envelope and smoothing | `engines/audio/audio-analysis.ts` | PASS — synthetic signal and silence unit cases |
| AF17-03 mouth response and mute | Audio Lab local meter/mouth preview | PASS COM RESSALVAS — 2D preview; mascot jaw binding pending |
| AF17-04 approximate frequency mouth shapes | `inferApproximateViseme` | PASS — synthetic centroid cases; disclosed as heuristic, not phoneme recognition |
| AF17-05 teardown and privacy | Audio Lab `stop`/`ngOnDestroy` | PASS COM RESSALVAS — code path releases resources; physical device validation pending |
| AF17-06 bilingual accessible lab | `/audio-lab`, locale dictionaries | PASS — browser page E2E; axe coverage currently dashboard-only |
| AF18-01 validated schema-v1 scene recipes | `engines/scenes/scene-recipes.ts` | PASS — preset validation and invalid mode/color unit tests |
| AF18-02 background, camera, framing and mascot preview | `/scenes`, `SceneHost.applyScene` | PASS COM RESSALVAS — chroma/renderer E2E; OBS transparency manual validation pending |
| AF18-03 bounded effects and reduced motion | Scene Studio CSS effects and reduced-motion preference | PASS — effects opt-in and media query disables animation |
| AF18-04 local image validation and URL cleanup | `SceneStudioPageComponent.loadBackground/clearBackground/ngOnDestroy` | PASS COM RESSALVAS — size/MIME enforced in code; browser file test pending |
| AF18-05 IndexedDB persistence | `SceneLibraryStore` | PASS — E2E confirms stored recipe |
| AF18-06 fullscreen presentation | Scene Studio Fullscreen API controls | PASS COM RESSALVAS — browser screen-capture manual check pending |
| AF18-07 scene changes preserve tracker state | Scene recipe application does not touch tracking services | PASS — no tracking service is owned by the feature; shared tracking composition remains pending |
| AF19-01 versioned pose data with rig/quaternion/expression/events/calibration | `motion-recording.model.ts`, `parseMotionRecording` | PASS — strict schema/parser and tests |
| AF19-02 explicit pose-only local capture | Recordings page manual local controls | PASS COM RESSALVAS — browser capture E2E; live tracker adapter pending |
| AF19-03 bounded sampling, chunks, quota and recovery | `MotionRecordingStore`, Recordings page | PASS COM RESSALVAS — local IndexedDB and bounded control E2E; abrupt reload/quota manual validation pending |
| AF19-04 timeline transport and SLERP | `sampleMotionRecording`, timeline controls | PASS — deterministic unit seek/interpolation and browser timeline test |
| AF19-05 non-destructive trim and chunk deletion | `trimMotionRecording`, `MotionRecordingStore.remove` | PASS COM RESSALVAS — trim-copy E2E; deletion browser validation pending |
| AF19-06 validated JSON import/export | recording parser and transfer controls | PASS COM RESSALVAS — parser unit coverage; browser file roundtrip pending |
| AF19-07 local bilingual recording UI | `/recordings`, Transloco dictionaries | PASS — PT-BR browser E2E; EN labels structurally provided |
| AF05-R1 modular face/hair/armor/limb refinement | `engines/avatar/mascot/*`, `procedural-mascot.ts` | PASS — unit module/parameter tests and four actual WebGL view screenshots |
| AF03-01 scene host and real sample geometry | `src/app/engines/rendering/scene-host.ts` | PASS — Three.js WebGL viewport in E2E |
| AF03-02 render lifecycle and visibility | `SceneHost` RAF, ResizeObserver, DPR limit and document visibility handling | PASS — browser behavior covered |
| AF03-03 context loss and WebGL failure handling | `SceneHost`, viewport status overlay | PASS — event handling E2E; actual driver failure manual |
| AF03-04 camera presets and fit | viewport toolbar and `SceneHost.frameObject` | PASS — browser controls |
| AF03-05 raycast selection | viewport canvas pointer selection | PASS — sample object selection E2E |
| AF03-06 helpers and shadows | viewport controls and `SceneHost` | PASS — toggles E2E |
| AF03-07 live renderer metrics | `RendererMetrics`, `WebGLRenderer.info.render` | PASS — actual renderer fields |
| AF03-08 explicit resource disposal | `SceneHost.dispose()` | PASS — route lifecycle |
| AF03-09 localized accessible viewport | `SceneViewportComponent`, PT-BR/EN dictionaries | PASS — axe zero violations |
| AF04-01 domain avatar/rig/provider/asset contracts | `src/app/engines/avatar/avatar.model.ts` | PASS — domain files contain no Angular/Three.js imports |
| AF04-02 explicit Y-up, +Z, camera/world/local coordinate frames | `avatar.model.ts`, `coordinate-adapter.ts` | PASS — transform unit tests |
| AF04-03 canonical humanoid hierarchy and finger chains | `canonical-rig.ts` | PASS — hierarchy validator and tests |
| AF04-04 local axes, rest pose and limits | `BoneDefinition`, `createNeutralPose`, `validateRig` | PASS — finite/unit checks |
| AF04-05 ID, parent, cycle and transform validation | `validateRig` | PASS — malformed fixture tests |
| AF04-06 provider hand and pose mapping | `provider-mappings.ts` | PASS — left/right maps validated |
| AF04-07 explicit coordinate conversion | `coordinate-adapter.ts` | PASS — translation/rotation/error tests |
| AF04-08 rig adapter capability contract | `AvatarRigAdapter`, `RigCapabilities` | PASS — typed API contract |
| AF04-09 selectable rig debug panel | `src/app/features/rig-lab/` | PASS — E2E interaction and axe |
| AF05-01 private mascot reference handling | `.gitignore`, local inspection only | PASS — not copied to public or used as texture |
| AF05-02 first-boot procedural avatar | `procedural-mascot.ts`, `SceneHost` | PASS — local Three.js construction |
| AF05-03 mascot visual identity | head, hair, torso, armor, glove, leg and boot modules | PASS COM RESSALVAS — original viewport screenshots; manual visual acceptance pending |
| AF05-04 editable deterministic parameters | `procedural-mascot.model.ts` | PASS — deterministic seed and dimension tests |
| AF05-05 modular geometry and original hidden regions | `procedural-mascot.ts` | PASS COM RESSALVAS — hand silhouette/details need visual tuning |
| AF05-06 geometry ownership and invalid inputs | `SceneHost.dispose`, mascot tests | PASS — scene lifecycle and range validation |
| AF05-07 four camera views | `e2e/foundation.spec.ts`, `docs/reports/screenshots/AF-05-*` | PASS — actual browser captures generated |
| AF06-01 five-finger bilateral rig model | `hand-rigging.model.ts`, `hand-rigging.ts` | PASS — five fingers, three joints, mirrored thumb axis |
| AF06-02 six hand pose presets | `HAND_POSE_PRESETS`, `createHandPose` | PASS — unit-tested deterministic poses |
| AF06-03 independent bounded finger controls | `/hand-lab`, `setFingerCurl` | PASS — five independent sliders and bounds test |
| AF06-04 normalized skin influence data | `createNormalizedSkinWeights` | PASS COM RESSALVAS — data validation only, not applied to skinned geometry |
| AF06-05 accessible localized manual lab | Hand Lab feature and PT-BR/EN dictionaries | PASS — E2E interactions and axe |
| AF06-06 hand rig test coverage | `hand-rigging.spec.ts`, E2E | PASS — structure, presets, curl isolation, weights |
| AF07-01 facial expression channels | `facial-expression.model.ts` | PASS — blink, mood, brow, jaw, pucker and five visemes |
| AF07-02 deterministic expression composition | `facial-expressions.ts` | PASS — clamp, priority, conflict and viseme tests |
| AF07-03 expression geometry adapter | `applyFacialPose`, mascot face meshes | PASS COM RESSALVAS — transform proxies; no morph target/export mesh |
| AF07-04 bounded look direction | `clampLookAt` | PASS — finite values and angular bounds tested |
| AF07-05 localized expression panel | `/face-lab`, PT-BR/EN dictionaries | PASS — E2E controls and axe |
| AF07-06 face behavior evidence | unit tests, E2E and screenshot AF-07 | PASS COM RESSALVAS — procedural preview now wired; exportable morph targets pending |
| AF08-01 versioned avatar recipe | `avatar-recipe.model.ts` | PASS — schema version 1, recipe-only fields |
| AF08-02 validation and JSON size limits | `avatar-recipes.ts` | PASS — schema/range/size/round-trip tests |
| AF08-03 transactional undo/redo | `RecipeHistory` | PASS — branch behavior unit-tested |
| AF08-04 local IndexedDB CRUD | `AvatarLibraryStore` | PASS — browser save/list E2E |
| AF08-05 creator editor and import/export | `/creator` | PASS COM RESSALVAS — fields persist; generator preview not connected |
| AF08-06 search, pagination and library actions | `/avatars` | PASS COM RESSALVAS — name search/paging/duplicate/delete/export |
| AF08-07 local privacy | IndexedDB store, recipe schema, no external API | PASS — no reference image in stored/public data |
| AF09-01 local binary GLB/VRM import | `importAvatarFile`, creator local file picker | PASS — size/type/container checks |
| AF09-02 external resource blocking | GLB JSON chunk inspection in `avatar-io.ts` | PASS — external buffer/image URIs rejected pre-loader |
| AF09-03 VRM extension loader | `VRMLoaderPlugin` registration | PASS COM RESSALVAS — VRM fixture/canonical mapping unverified |
| AF09-04 import fallback/resource lifecycle | importer returns scene/dispose, creator retains mascot | PASS — errors do not replace default avatar |
| AF09-05 binary GLB export | `exportSceneToGlb`, creator download | PASS — actual export/reimport E2E |
| AF09-06 model metadata and incomplete rig reporting | `ImportedAvatarInfo` | PASS COM RESSALVAS — counts/extensions only; capabilities not retargeted |
| AF09-07 local GLB round trip | Playwright creator E2E, `AF-09-glb-io.png` | PASS — procedural author fixture round-trips |
| AF10-01 explicit camera permission | Start button → `CameraCaptureService.start` | PASS — idle-before-click fake-media E2E |
| AF10-02 device/resolution/FPS controls | `/camera`, `CameraSettings` | PASS — local picker and constraints |
| AF10-03 lifecycle/error/teardown | CameraCaptureService | PASS — state model, stop/dispose/ended/visibility handlers |
| AF10-04 frame callback/timestamps | requestVideoFrameCallback with RAF fallback | PASS — E2E observes frame metadata |
| AF10-05 display-only mirror | video CSS class `.mirrored` | PASS — original video element used for future inference |
| AF10-06 local privacy/no microphone | service constraints and no persistence | PASS — `audio:false`, no recording path |
| AF10-07 synthetic camera validation | Playwright fake-media E2E, screenshot AF-10 | PASS COM RESSALVAS — physical camera/manual denial not exercised |
| AF11-01 local HandLandmarker VIDEO/two hands/thresholds | `hand-landmarker.worker.ts` | PASS — local module WASM and E2E ready state; two hand detections await an authorized fixture |
| AF11-02 one in-flight transferable frame and disposal | `hand-lab-page.component.ts`, worker | PASS — E2E inference and stop cleanup |
| AF11-03 local timestamp/normalized/world landmarks and provider confidence | Worker response contract | PASS — local inference; no per-landmark confidence fabricated |
| AF11-04 zero/one/two hands and 21-point validation | `hand-tracking.ts`, synthetic specs | PASS — synthetic domain tests only |
| AF11-05 mirrored preview overlay and metrics | `/hand-lab` template | PASS COM RESSALVAS — metrics E2E; hand overlay alignment needs human fixture |
| AF11-06 temporal identity association | `TemporalHandAssociator` | PASS — synthetic association test; crossed live hands pending |
| AF11-07 stop/teardown inference and camera | hand lab and camera service | PASS — E2E returns to idle and video is hidden |
| AF12-01 orthonormal palm basis and degenerate rejection | `hand-retargeting.ts` | PASS — synthetic collapsed basis returns no pose |
| AF12-02 bilateral finger flexion/abduction | `HandRetargetingSession` | PASS COM RESSALVAS — 15 bounded joints per side; live human samples pending |
| AF12-03 canonical rest/local-axis and parent-inverse rotations | canonical bone `boneRotations` output | PASS — all emitted quaternions normalized in unit tests |
| AF12-04 neutral finger/wrist calibration | `calibrateNeutral` | PASS — synthetic neutral pose maps to identity wrist and zero curl |
| AF12-05 dt smoothing and sensitivity controls | session + Hand Lab | PASS — state/domain tests and control E2E |
| AF12-06 hold/lost/reacquiring and malformed data | session error/state logic | PASS — unit coverage for malformed data and loss/recovery |
| AF12-07 side-by-side local overlay and procedural 3D hand | Hand Lab workspace and `HandPosePreviewComponent` | PASS COM RESSALVAS — manual preview screenshot; captured hand motion still needs human fixture |
| AF13-01 local FaceLandmarker module worker and model | `face-landmarker.worker.ts`, provisioned local assets | PASS — Playwright fake-camera inference startup |
| AF13-02 transferable frames and explicit camera lifecycle | `face-lab-page.component.ts`, camera service | PASS — one frame in flight; stop E2E |
| AF13-03 category validation and canonical facial mapping | `face-retargeting.ts` | PASS — synthetic unit cases, missing categories neutral, bounds enforced |
| AF13-04 neutral calibration and head-reference rotation | `FaceRetargetingSession.calibrateNeutral` | PASS — neutral offsets and identity-reference tests |
| AF13-05 bounded head transform validation and approximate gaze | matrix validation, `faceLookAt`, sensitivity controls | PASS COM RESSALVAS — synthetic matrices pass; physical axis convention requires manual check |
| AF13-06 smoothing, loss hold, neutral reacquisition | `FaceRetargetingSession` | PASS — deterministic synthetic state tests |
| AF13-07 local avatar preview and accessible bilingual lab | Face Lab, `SceneHost.setFacialPose`, translations | PASS COM RESSALVAS — E2E preview and fake camera; no face in synthetic test pattern |
| AF13-08 no persistence of face/video results | component/worker in-memory lifecycle, `CameraCaptureService` | PASS — no storage/upload path; UI states local processing |
| AF14-01 local PoseLandmarker worker/model | `pose-landmarker.worker.ts`, provisioned model/WASM | PASS — focused fake-camera E2E loads worker |
| AF14-02 normalized 33-landmark validation and confidence | `body-pose.ts`, `validatePoseFrame` | PASS — unit cases validate malformed/invisible points |
| AF14-03 two-segment IK with pole and reach clamping | `solveTwoBoneIk` | PASS — reachable/unreachable tests preserve lengths |
| AF14-04 seated upper-body default and experimental full-body label | Pose Lab mode controls | PASS COM RESSALVAS — full-body marker visible; leg solving not implemented |
| AF14-05 actual pose overlay and region state | Pose Lab SVG overlay / region status | PASS COM RESSALVAS — fake-camera E2E sees worker ready, no authorized human fixture |
| AF14-06 explicit local camera, bilingual UI and teardown | Pose Lab and worker | PASS — focused E2E start/stop; hand fusion and skinned mascot binding pending |
| AF15-01 cancellable motion session lifecycle | `MotionSessionController` | PASS — single start, pause/resume/stop, failed/cancelled init and disposal tests |
| AF15-02 profile source ordering and hand priority | `MOTION_PROFILES`, `MotionScheduler.scheduledSources` | PASS — profile unit tests; shared live workers pending |
| AF15-03 freshness window and out-of-order rejection | `MotionScheduler.createFrame` and `submit` | PASS — stale-channel and ordering tests |
| AF15-04 timestamp-based rates, percentiles, drops and result age | `MotionScheduler.metrics` | PASS — fixed timestamp unit cases; replay UI labels result age as estimate |
| AF15-05 replay without camera and profile calibration reset | Motion Studio replay, controller calibration key | PASS — unit and browser replay E2E |
| AF15-06 localized session controls and status | Motion Studio feature and PT-BR/EN dictionaries | PASS — E2E profile, replay, pause, stop |
| AF15-07 shared live trackers and single cross-route pipeline | Current feature worker adapters | PARTIAL — current per-feature workers remain independent; documented limitation |
| AF16-01 palm-normalized pinch/fist/open/V/point/wave/sequence rules | `GestureRecognizer` and gesture engine models | PASS COM RESSALVAS — static fixtures tested; wave and real false-positive rates require live camera |
| AF16-02 dwell, confidence, cooldown, begin/update/end and lost cancellation | `gesture-engine.ts` | PASS — deterministic unit cases include no repeated begin and confidence loss |
| AF16-03 camera-free fixture replay, history and sensitivity controls | Gestures Lab | PASS — browser replay E2E and synthetic unit fixtures |
| AF16-04 application action binding editor | Gestures Lab safe action union | PASS COM RESSALVAS — action selection stored; shared runtime dispatcher pending |
| AF16-05 local persistence, disable state and command safety | `gesture-bindings.model.ts` | PASS — round-trip/corruption and unknown/recording confirmation validation tests |
| AF16-06 bilingual accessible Gestures Lab | feature template/styles and locale dictionaries | PASS — E2E fixture, binding persistence and loss cancellation |
| AF02-01 pinned runtime and model manifest | `scripts/assets-manifest.json`, `package.json` | PASS — exact package and immutable model paths |
| AF02-02 idempotent integrity-checked provisioning | `scripts/assets.mjs` | PASS — hash/size validation and valid-file reuse |
| AF02-03 local WASM resolution | `scripts/assets.mjs`, `public/assets/vision/` | PASS — exact installed package filenames |
| AF02-04 offline runtime assets and subdirectory base | `public/assets/vision/`, `npm run build:pages` | PASS — same-origin and Angular base href |
| AF02-05 CI missing/corrupt asset gate | `.github/workflows/validate.yml`, `assets:verify` | PASS — actionable missing-file error |

# SPEC-AF-AUX-07 — UI/UX Modernization & Full Motion Capture Integration

## 1. Context & Problem Statement

In AF-AUX-06, Zeca's 3D anatomy, armor integration, and studio materials were established. However, two critical gaps remain:
1. **Motion Capture Gap**: During live webcam testing, only head movements animate the 3D avatar. Hands, fingers, wrists, and arms do not move on Zeca because `MotionStudioPageComponent` only runs a simulated timer, `PoseLab` only draws 2D SVG overlays, `HandLab` only drives an isolated hand preview, and `SceneHost` lacks `setBodyPose` / `setHandPoses` rig application.
2. **UI/UX Modernization**: The studio shell and Motion Studio need a cohesive dark/light professional 3D tool aesthetic, collapsible sidebar, status bar, capture layouts, capture settings, calibration, and real-time tracking diagnostics.

## 2. Requirements

- **AUX07-01 (Complete Audit)**: Map the full pipeline `Webcam -> Frame Capture -> MediaPipe -> Tracking Result -> Motion Fusion -> Retargeting -> Avatar Rig -> Animation Update -> Three.js Renderer` and document root causes.
- **AUX07-02 (Design System & App Shell)**: Consolidate CSS design tokens (`--bg`, `--surface`, `--surface-elevated`, `--border`, `--accent`, status colors, typography, z-index) in `src/styles.scss` for dark and light themes without emojis; upgrade `StudioShellComponent` with collapsible sidebar, top bar, and status bar.
- **AUX07-03 (Arm & Upper-Body Retargeting + IK)**: Extend `body-pose.ts` with `retargetUpperBodyBones` converting MediaPipe Pose landmarks (`11..16`, `23, 24`) into local bone quaternions for `upperArmLeft/Right`, `lowerArmLeft/Right`, and `spine`, with Two-Bone IK clamping and mirror support.
- **AUX07-04 (Motion Fusion & Smoothing Engine)**: Implement `motion-fusion.ts` with per-region state machines (`disabled`, `searching`, `tracking`, `partial`, `temporarilyLost`, `lost`, `recovering`, `error`), SLERP/EMA smoothing, partial-visibility fallback (hand visible without elbow/shoulder), calibration offsets, and bone ownership (preventing `IdleAnimation` from overwriting tracked bones).
- **AUX07-05 (Rig Animation Controller in SceneHost)**: Wire `setBodyPose` and `setHandPoses` into `SceneHost` (via pure `applyMotionToMascot`) so `Bone | upperArm*`, `Bone | lowerArm*`, `Bone | hand*`, and all 30 finger phalanx bones animate in real time.
- **AUX07-06 (Integrated Motion Studio)**: Upgrade `MotionStudioPageComponent` with live webcam + simultaneous Face/Hand/Pose MediaPipe workers, 3D Zeca `SceneHost` viewport, 2D landmarks overlay, Tracking Inspector with real states, Capture Layouts (`studio`, `avatarFocus`, `cameraFocus`, `diagnostics`, `presenter`, `fullscreen`), Capture Settings, Calibration, and Motion Diagnostics (preserving Replay mode).
- **AUX07-07 (Verification & Documentation)**: Add deterministic unit tests for coordinate mirroring, arm/finger/wrist retargeting, Motion Fusion, and rig propagation; run `lint`, `typecheck`, `test`, `build`, `check:governance`, and `test:e2e`; write all required `AF-AUX-07` reports.

# AF-AUX-07 — Initial System Audit

## 1. End-to-End Pipeline Trace

```
Webcam (CameraCaptureService)
  ├─> FaceLab: face-landmarker.worker -> faceRetargeting -> SceneHost.setFacialPose() [WORKS: Head/Face]
  ├─> HandLab: hand-landmarker.worker -> HandRetargetingSession -> HandPosePreviewComponent [ISOLATED: Not connected to Zeca]
  ├─> PoseLab: pose-landmarker.worker -> retargetUpperBody() -> 2D SVG overlay [ISOLATED: No 3D rig, no bone rotations]
  └─> MotionStudio: setInterval() replay timer only [NOT CONNECTED: No webcam, no workers, no SceneHost]
```

## 2. Root Causes of Missing Hand & Arm Movement

1. **Motion Studio was a replay-only stub**: `MotionStudioPageComponent` did not instantiate `CameraCaptureService`, MediaPipe workers, or `SceneHost`.
2. **`SceneHost` lacked body & hand rig application**: `SceneHost` only exposed `setFacialPose(...)`. It had no `setBodyPose(...)` or `setHandPoses(...)` to update `Bone | upperArm*`, `Bone | lowerArm*`, `Bone | hand*`, or finger phalanx groups on `this.mascot`.
3. **Pose retargeting stopped at 2D/3D IK coordinates**: `retargetUpperBody` in `body-pose.ts` returned `TwoBoneIkResult` positions, not local bone quaternions relative to the canonical rest pose.
4. **No Motion Fusion or bone ownership**: No coordinator synchronized Face, Pose, and Hand timestamps, smoothed quaternions, handled partial hand visibility, or prevented `IdleAnimation` from overwriting tracked regions.

## 3. Feature Status Matrix (Pre-AF-AUX-07)

| Capability | Status | Evidence / Root Cause |
| --- | --- | --- |
| Local Vision Assets (`.task`, WASM) | Implemented & Validated | All 7 files present in `public/assets/vision/` |
| MediaPipe Web Workers (Face, Hand, Pose) | Implemented & Validated | `face/hand/pose-landmarker.worker.ts` initialized with `VIDEO` mode |
| Face Tracking -> Zeca Head | Implemented & Validated | `FaceLabPageComponent` -> `SceneHost.setFacialPose` |
| Hand Tracking & Finger Retargeting | Implemented Partially | `HandRetargetingSession` computes quaternions, but only drives `HandPosePreviewComponent` |
| Pose Tracking & Arm Retargeting | Implemented Partially | `retargetUpperBody` computes IK targets, but no bone rotations or 3D rig binding |
| Motion Studio Live Capture | Not Functional (Stub) | Only `setInterval` simulated replay |
| Motion Fusion & Calibration | Not Implemented | Missing fusion engine, smoothing, and loss recovery |

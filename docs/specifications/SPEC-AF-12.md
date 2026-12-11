# SPEC-AF-12 — Finger and wrist retargeting

## Requirements

| ID | Requirement | Implementation/evidence |
| --- | --- | --- |
| AF12-01 | Build a stable orthonormal palm frame from wrist and MCP landmarks; reject degenerate bases. | `hand-retargeting.ts`; synthetic degenerate-basis test. |
| AF12-02 | Convert finger vectors into bounded flexion and abduction for all five fingers on both canonical sides. | `HandRetargetingSession`; bilateral fixture and 15-joint tests. |
| AF12-03 | Produce local canonical bone rotations using each bone's rest quaternion and local axes; derive wrist-local rotation through parent-rest inverse. | `boneRotations` in retarget output; normalized quaternion tests. |
| AF12-04 | Calibrate neutral finger and wrist transforms without using provider world origin as avatar translation. | `calibrateNeutral`; identity-neutral test. |
| AF12-05 | Smooth angles and wrist rotation using dt-based exponential interpolation; validate configurable sensitivity and limits. | `smoothingSeconds`, threshold tests and sensitivity controls. |
| AF12-06 | Track tracking/lost/reacquiring state, hold briefly, then return smoothly toward neutral; reject malformed points and extreme wrist jumps. | Session state tests, safe measurement and jump threshold. |
| AF12-07 | Show camera/landmark view beside a procedural 3D hand, with explicit calibration and sensitivity controls. | `/hand-lab` workspace and `HandPosePreviewComponent`; screenshot `AF-12-hand-retargeting.png`. |
| AF12-08 | Keep retargeting data local and avoid treating provider landmarks as avatar-global position. | No persistence/network path; output exposes only local rotations and finger angles. |

## Error cases and limits

Malformed or collapsed world landmarks produce no retarget output. Sensitivity outside configured limits throws `RangeError`. A wrist orientation jump above 0.72π enters the loss/recovery path. Avatar translation is intentionally not derived from the provider's hand-local world landmark origin.

The 3D preview is a procedural hand rig, not the full mascot's glove or imported VRM. A user-authorized human hand fixture is unavailable, so captured fist, pinch, point, V sign, and wrist motion are not yet visually validated against the live model. The fake-camera E2E proves worker lifecycle only, not hand biomechanics.

## Acceptance

Synthetic domain tests cover bilateral mapping, 15 local joints per hand, normalized quaternions, neutral calibration, invalid landmarks, sensitivity validation, loss hold and reacquisition. E2E covers the 3D manual preview, explicit calibration availability and sensitivity control; live shape/identity acceptance needs an authorized fixture or physical webcam review.

## Non-goals

No full-body motion retargeting, avatar-global translation, automatic sign/gesture classification, recording, or VRM bone retargeting is included.

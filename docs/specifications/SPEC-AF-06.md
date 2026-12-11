# SPEC-AF-06 — Hand articulation contracts and manual pose lab

## Requirements

1. **AF06-01 Finger rig contract:** model left/right hands, five fingers, three joints per finger, independent thumb opposition and bounded curl.
2. **AF06-02 Presets:** expose neutral, open, fist, pinch, point and V sign poses as deterministic local domain data.
3. **AF06-03 Independent control:** manual adjustments change only the chosen finger's joints; validate finite values and configured anatomical bounds.
4. **AF06-04 Skin weights:** provide up to four nearest influences with finite non-negative normalized weights and reject malformed distances.
5. **AF06-05 Localized UI:** activate an accessible PT-BR/EN hand lab with side selection, presets and individual finger sliders. It must not request camera permission or imply live tracking.
6. **AF06-06 Validation:** tests cover bilateral structure, pose presets, independent adjustment and normalized weight data.

## Contracts and errors

`HandRigDefinition`, `HandJointPose`, `HandPosePreset` and `SkinWeightSet` live in `hand-rigging.model.ts`. `createHandPose()` emits 15 joints for one hand. `setFingerCurl()` and `createNormalizedSkinWeights()` throw `RangeError` for invalid limits/distances. The current weight helper returns normalized influence data; production `SkinnedMesh` binding and per-segment geometry integration remain future work.

## Acceptance and limitations

- Both hands declare five fingers and 15 joints; thumb opposition mirrors across sides.
- All six presets validate; slider changes remain isolated to one finger.
- Weight sets have four slots and sum to one.
- The UI is an accessible 2D parameter lab. It does not yet deform the mascot's 3D hand or armor. Physical interpenetration review and production bind-pose validation remain pending.

## Non-goals

No hand tracking, webcam access, retargeting, production skin mesh, inverse kinematics or captured gesture recognition.

# SPEC-AF-07 — Procedural face controls and expression composition

## Requirements

1. **AF07-01 Face channels:** define blink left/right, smile, frown, surprise, brow up/down, jaw open, pucker and AA/IH/OU/EE/OH visemes.
2. **AF07-02 Composition:** clamp all channel weights to `[0,1]`, combine priority layers deterministically, resolve smile/frown conflicts, normalize simultaneous visemes and open the jaw for open-mouth visemes.
3. **AF07-03 Geometry adapter:** apply face channels to separate eye meshes, smile line, brows and jaw without hiding eye geometry or moving the head group. Repeated application must not accumulate transforms.
4. **AF07-04 Look direction:** clamp yaw and pitch to bounded local angles and reject non-finite data.
5. **AF07-05 Manual controls:** expose localized presets, sliders and look controls with no camera or tracking permission.
6. **AF07-06 Verification:** test clamping, composition, viseme normalization, independent blinks, bounded look and finite mesh transforms; capture the face lab.

## Contracts and errors

`FacialChannel`, `FacialWeights`, `ExpressionLayer` and `LookAtAngles` live in `facial-expression.model.ts`. `clampFacialWeights`, `composeExpressions`, `clampLookAt` and `applyFacialPose` live in framework-independent `facial-expressions.ts`. Non-finite channels, priorities or gaze angles throw `RangeError`; normalized channels remain finite in `[0,1]`.

## Acceptance and limitations

- Independent eye blink keeps eye meshes present at a positive scale; gaze stays inside ±0.48 rad yaw and ±0.32 rad pitch.
- Face Lab exposes all channels in PT-BR/EN and a preset panel. Unit tests verify deterministic clamping and conflict handling.
- Current geometry adapter manipulates named existing face parts with transforms; it does not create exported morph targets or full lip topology.
- Face Lab edits local state only. It is not yet connected to a rendered avatar instance, and visemes have no deformed-mouth renderer. Runtime camera inference is later AF-13.

## Non-goals

No webcam access, face landmark inference, audio-driven lip sync, third-party face assets or export-ready morph targets.

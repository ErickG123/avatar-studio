# SPEC-AF-AUX-03 — Character polish and visual identity

## Scope

Extend the AF-AUX-02 procedural head work without replacing the body or canonical rig. Keep the local original mascot image as private visual guidance.

## Requirements

- AUX03-01: Replace the single solid frontal quiff read with deterministic, curved, variable-section hair locks, directional grooves, a natural hairline and restrained brown variation.
- AUX03-02: Refine the young adult face (jaw, chin, cheeks, nose, lids, brows, smile and ears) while retaining expression controls.
- AUX03-03: Integrate a moderate blue metallic cervical collar without blocking the jaw or head movement.
- AUX03-04: Make the chest center configurable between the existing circular core and a blue plate design.
- AUX03-05: Refine skin, ceramic armor and metallic blue material response; make illumination presets local and self-contained.
- AUX03-06: Provide deterministic, optional idle breathing/head motion/blinks/eye gaze with capture priority on tracked channels.
- AUX03-07: Preserve bone IDs, rig hierarchy, finger joints, face retargeting and motion retargeting.
- AUX03-08: Generate real images for full-body, close-face, hair, expression and lighting comparisons; report measured performance changes.

## Contracts and error cases

Hair parameters must be finite, density is clamped to a bounded integer, and generation is deterministic for a seed. Unknown chest/lighting/idle presets are rejected. Idle is an additive low-amplitude layer; tracked channels override idle channels. Scene and mesh resources must be disposed by their owner. Reduced-motion and disabled-idle states use a neutral pose.

## Non-goals

No external HDRI/image dependencies, no rig renaming, no webcam requirement, no static head asset, and no automatic capture permission. Existing scene backgrounds remain configurable by the scene system.

## Acceptance

Hair locks read as swept and layered from frontal, side and 3/4 views; facial and collar controls remain bounded; the chest variant and light presets switch without recreating the body; idle is locally testable and can be disabled; rig/expression tests and visual E2E evidence pass.

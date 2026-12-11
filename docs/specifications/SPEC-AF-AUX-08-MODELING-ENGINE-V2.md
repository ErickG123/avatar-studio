# SPEC-AF-AUX-08 — Advanced Character Modeling Engine V2 & Zeca Visual Reconstruction

## 1. Goal

Build **AvatarModelingEngine V2** (`src/app/engines/avatar/v2/`) to reconstruct **Zeca** with animated-film stylized quality: a continuous, Loop-subdivided, skeletal `SkinnedMesh` humanoid body with almond-shaped recessed eyes, sculpted lips and morph targets, a cohesive subdivided swept-quiff hair mass, and surface-conformed white ceramic & deep metallic blue armor, while preserving V1 (`AF-AUX-04`/`05`/`06`), Motion Capture (`AF-AUX-07`), and `.glb` export/re-import.

## 2. Requirements

- **AUX08-01 (Audit & Decision)**: Audit V1 primitives, run isolated POCs (section loft, Loop subdivision, SDF/implicit evaluation, armor projection, skinning), and document the architecture decision in ADR-0009.
- **AUX08-02 (Coexistent V2 Architecture)**: Separate pure V2 contracts and modules (`anatomy-definition.ts`, `subdivision.ts`, `body-sculptor.ts`, `face-sculptor.ts`, `hair-sculptor.ts`, `armor-conformer.ts`, `rig-skinning.ts`, `character-assembler.ts`, `modeling-engine-v2.ts`) selectable alongside V1 without breaking existing presets.
- **AUX08-03 (Continuous Skinned Anatomy)**: Build a unified humanoid control cage (torso, neck, shoulders, upper arms, forearms, thighs, calves, ankles) subdivided via attribute-preserving Loop subdivision and bound to a Three.js `Skeleton` (`SkinnedMesh` with normalized `skinIndex`/`skinWeight`).
- **AUX08-04 (V2 Face, Almond Eyes, Brows & Morph Targets)**: Sculpt a continuous head mesh with facial landmarks, almond-shaped orbital openings, recessed eyeballs with procedural iris/pupil/catchlights, curved upper/lower eyelids, thick tapered brows, integrated nose, friendly slightly asymmetric closed-lip smile, and vertex-consistent morph targets (`smile`, `jawOpen`, `blinkLeft`, `blinkRight`, `browUp`, `browDown`, `mouthPucker`, `mouthFunnel`, visemes).
- **AUX08-05 (Sculpted Hair Mass)**: Replace thin parallel tubes with a unified asymmetric swept-quiff hair control volume + carved lock ridges + Loop subdivision + tapered framing locks, finished with non-metallic directional groove roughness/bump.
- **AUX08-06 (Conformed Armor Surface Engine)**: Project the broad blue metallic chest V-plate, white ceramic collar rim, blue metallic neckpiece, deltoid shoulder armor, forearm/shin plates, and blue metallic pelvic shell directly from the underlying `AnatomyDefinition` surface with beveled thickness and bone/skin binding.
- **AUX08-07 (Motion Capture & GLB Export)**: Drive V2 `Skeleton` bones seamlessly from `MotionFusionEngine` / `applyFusedMotionToMascot`, and validate `GLTFExporter` `.glb` export and `GLTFLoader` re-import.
- **AUX08-08 (Iterative Visual Validation & Gates)**: Capture multi-angle full-body, close-up, wireframe, skeleton, and pose screenshots via Playwright, inspect visually across 3+ refinement cycles, and pass `lint`, `typecheck`, `test`, `build`, `check:governance`, and `test:e2e`.

# AF-AUX-08 — Final Report (Modeling Engine V2 & Zeca Visual Reconstruction)

## 1. Architecture & Technical Decisions
- **ADR-0009 (`docs/adr/0009-modeling-engine-v2.md`)**: Selected Approach A (Pure TypeScript Procedural V2) under `src/app/engines/avatar/v2/`:
  - `v2.model.ts`: Single `AnatomyDefinition` (`ZECA_ANATOMY_V2`) source of truth for both meshes and `Skeleton` rest poses.
  - `subdivision.ts`: Attribute-preserving Loop subdivision (`subdivideLoop`) preserving `uv`, `color`, `skinIndex`, `skinWeight`, and `morphAttributes.position`.
  - `rig-skinning.ts`: `createV2Rig` (`Skeleton` with `Bone | *` naming) + per-region `computeSmoothSkinWeights` (`torso`, `armLeft`, `armRight`, `legLeft`, `legRight`).
  - `body-sculptor.ts`: Continuous Loop-subdivided `SkinnedMesh` torso, arms, and legs without exposed spherical shoulder/elbow/knee joints.
  - `face-sculptor.ts`: Loop-subdivided continuous head mesh with `smile` / `jawOpen` morph targets, almond-shaped eyes, radial irises, curved lids, thick tapered brows, integrated nose, and friendly closed-lip smile.
  - `hair-sculptor.ts`: Subdivided scalp cap + solid swept-quiff mass + broad overlapping framing waves.
  - `armor-conformer.ts`: Surface-conformed `SkinnedMesh` blue chest V-plate, pelvic shell, collar rim, metallic rings, articulated hands, and boots.
- **V1 Coexistence**: `ZECA_V1_MASCOT_PRESET` (`AF-AUX-05`) and `LEGACY_MASCOT_PARAMETERS` (`AF-AUX-04`) remain selectable via `engineVersion: 'v1' | 'v2'`.

## 2. Verification Results
- `npm run lint`: passed (0 errors)
- `npm run typecheck`: passed (0 errors)
- `npm test`: **24 test files / 81 tests passed** (including `v2-engine.spec.ts` validating `SkinnedMesh` `skinWeight` normalization, `morphTargetDictionary`, and binary `.glb` export via `GLTFExporter`).
- `npm run build`: succeeded (`Initial total: 319.91 kB`)
- `npm run check:governance`: passed
- `npx playwright test --workers=1`: **26 / 26 E2E tests passed** (including `zeca-inspection.spec.ts`, `head-lab.spec.ts`, `motion-capture-integration.spec.ts`).

## 3. Licenses & Assets
- Zero new third-party runtime packages added; all V2 algorithms are pure TypeScript + Three.js (`0.187.0`, MIT).
- Private Zeca references (`referencias/zeca/zeca-reference-01.png`, `zeca-reference-02.png`) remain gitignored and outside `public/`.

## 4. Remaining Limitations
- Hands/fingers and boots remain articulated rigid segments attached to `Bone | *` groups for crisp mechanical glove/boot silhouette and exact finger joint control.
- Visual fidelity vs. offline studio-rendered Pixar-style illustrations is constrained by real-time browser procedural geometry without hand-authored textures or offline subsurface scattering shaders.

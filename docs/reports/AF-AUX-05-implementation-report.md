# AF-AUX-05 — Implementation Report

## Summary
- Organized private local references in `referencias/zeca/zeca-reference-01.png` and `referencias/zeca/zeca-reference-02.png` (gitignored, never copied to `public/`).
- Created exclusive Zeca preset modules under `src/app/engines/avatar/presets/zeca/` (`zeca-head.preset.ts`, `zeca-face.preset.ts`, `zeca-hair.preset.ts`, `zeca-body.preset.ts`, `zeca-armor.preset.ts`, `zeca-materials.preset.ts`, `zeca-avatar.preset.ts`, `index.ts`).
- Rebuilt continuous parametric face geometry with temple, brow ridge, orbital socket, cheek, nasal bridge/tip/alae, and chin sculpting plus subtle vertex-color skin shading.
- Fixed the `Mouth | oral cavity` `scale.x = 1` bug in `facial-expressions.ts` that caused a 2m horizontal bar when opening the mouth, and hid teeth/tongue when `mouthOpen` is below threshold.
- Upgraded `hair-strand-generator.ts` to parallel-transported (Bishop) frames and rebuilt `mascot-hair.ts` with fitted scalp/crown/nape coverage and broad swept locks.
- Upgraded `mascot-torso.ts`, `mascot-limbs.ts`, and `mascot-materials.ts` with contoured blue chest V-plate, layered metallic collar + white ceramic rim, ceramic/metallic `MeshPhysicalMaterial`, and procedural hair bump texture.
- Added `validation-poses.ts` (9 poses) and upgraded `HeadLabPageComponent` with preset switching, validation poses, close-up/full-body views, and local-only reference image comparison.

## Recorded Verification Baseline (AF-AUX-05)
- `npm run lint`: passed (0 errors)
- `npm run typecheck`: passed (0 errors)
- `npm test`: 22 test files passed, 75 tests passed
- `npm run build`: succeeded (`Initial total: 319.66 kB`)
- `npm run check:governance`: passed
- `npm run test:e2e`: 24 passed, 1 failed (`e2e/head-lab.spec.ts` strict mode ambiguity on `'Frontal'` vs `'Corpo frontal'`, resolved in AF-AUX-06 by adding `exact: true`).

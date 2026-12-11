# AF-AUX-06 — Rig & Motion Validation Report

- **Canonical Bone Preservation**: All `Bone | *` identifiers (`clavicle*`, `upperArm*`, `lowerArm*`, `hand*`, `thumb*`, `index*`, `middle*`, `ring*`, `little*`, `thigh*`, `shin*`, `foot*`, `toe*`) preserved with updated child offsets matching the +11% leg and +4% torso proportions.
- **Validation Poses Tested (12/12)**: `neutral`, `aPose`, `tPose`, `crossedArms`, `handNearChin`, `wave`, `pointing`, `presentation`, `smile`, `armsUp`, `closedFists`, `openHands` verified in unit tests (`zeca-preset.spec.ts`) and visual captures (`crossedArms`, `armsUp`, `handNearChin`).
- **Intersection Checks**:
  - Collar vs. Chin: `headY` adjusted proportionally (`0.845 * legLengthScale + 0.815 * torsoLengthScale`), maintaining ~2 cm clearance.
  - Shoulders (`armsUp` / `crossedArms`): Deltoid caps rotate cleanly with `upperArm*` without clipping through the chest plate.
- **Motion Capture Contracts**: `hand-retargeting.spec.ts` (6/6), `face-retargeting.spec.ts` (5/5), `body-pose.spec.ts` (3/3), `facial-expressions.spec.ts` (4/4), and `canonical-rig.spec.ts` (5/5) all pass without modification.

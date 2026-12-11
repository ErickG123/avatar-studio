# AF-AUX-08 — Current Model Audit (V1)

## 1. Structural Classification of Existing Modules

| Component | File(s) | Current Technique | Structural Limitation | Classification |
| --- | --- | --- | --- | --- |
| **Face Mesh** | `face-geometry-generator.ts` | Polar sphere + Gaussian bumps | No real eye-opening edge loops or lip cavity | Needs reconstruction (V2) |
| **Eyes & Lids** | `eye-generator.ts` | Ellipsoids + tube curves | Round/oval sclera; no almond-shaped lid crease | Needs reconstruction (V2) |
| **Hair** | `mascot-hair.ts`, `hair-strand-generator.ts` | Ellipsoid cap + 14 `CatmullRomCurve3` strands | Strands still read as separated ribbons/tubes | Needs alternative approach (V2) |
| **Torso & Pelvis** | `mascot-torso.ts`, `anatomical-loft-generator.ts` | Separate lofted torso, pelvis, and chest shell | Visible seam between torso, pelvis, and chest plate | Needs reconstruction (V2) |
| **Limbs & Joints** | `mascot-limbs.ts` | Separate arm/leg lofts + sphere joints | Exposed ball joints at shoulders, elbows, and knees | Needs reconstruction (V2) |
| **Hands** | `mascot-limbs.ts` | Ellipsoid palm + segment phalanges | Articulated & functional; acceptable with smoother joints | Reusable with refinement |
| **Materials** | `mascot-materials.ts` | `MeshPhysicalMaterial` + procedural iris/hair bump | Strong PBR base; benefits from `RoomEnvironment` | Reusable with refinement |
| **Rig & Motion** | `canonical-rig.ts`, `motion-fusion.ts` | `Bone \| *` hierarchy + `MotionFusionEngine` | Works cleanly; V2 must bind `Skeleton` + adapter | Reusable without breaking contracts |

# SPEC-AF-AUX-09 — Zeca V3: Hybrid Character Reconstruction & Automated Asset Pipeline

## 1. Context & Strategy Shift

Despite procedural improvements in AF-AUX-05..08, pure Three.js primitive/loft sculpting still exhibits anatomical thinness, artificial hair strips, and limited facial expression quality compared to the Zeca reference illustrations. AF-AUX-09 adopts a **hybrid asset pipeline**:
- **Offline Automated Production**: Portable official Blender (`4.2.3 LTS`) + CC0 **Blender Studio Human Base Meshes** (`v1.4.1`) orchestrated by Node.js scripts under `tools/avatar-pipeline/`.
- **Runtime Browser Execution**: Zero Blender/Python dependency at runtime; Angular + Three.js loads the exported `public/assets/avatars/zeca/v3/zeca-v3.glb` with full `Skeleton`, `SkinnedMesh`, and morph target (`shape key`) support, driving it with the existing `MotionFusionEngine` and `SceneHost`.
- **Preservation**: V1 (`AF-AUX-05`), V2 (`AF-AUX-08`), and Legacy (`AF-AUX-04`) presets remain selectable.

## 2. Requirements

- **AUX09-01 (Automated Environment & Assets)**: `npm run avatar:setup` downloads/verifies portable Blender 4.2.3 LTS into `.tools/blender/`; `npm run avatar:assets` downloads/verifies CC0 Human Base Meshes v1.4.1 into `assets-source/base-meshes/` with recorded licenses & SHA-256 manifests.
- **AUX09-02 (Base Mesh Evaluation)**: Compare at least two CC0 base meshes (e.g. `Stylized Male` vs `Realistic Male`) with renders and metrics before selecting `Stylized Male`.
- **AUX09-03 (Head, Eyes, Brows, Nose, Smile & Hair)**: Sculpt stylized youthful proportions, expressive open blue eyes with radial iris & eyelids, thick arched brown eyebrows, integrated nose, friendly asymmetric smile, and cohesive swept-quiff sculpted hair (no vertical tubes or comb strips).
- **AUX09-04 (Conformed Armor & Materials)**: Build surface-conformed metallic blue collar + white ceramic rim, broad contoured blue upper-chest armor, white abdomen, blue metallic pelvic armor, deltoid shoulder plates, arm/wrist cuffs, articulated 5-finger white gloves, elongated legs, and futuristic boots.
- **AUX09-05 (Full Humanoid Rig, Skinning & Shape Keys)**: Bind all `Bone | *` humanoid and 30 finger bones, normalized skin weights, and facial shape keys (`blinkLeft`, `blinkRight`, `jawOpen`, `mouthSmileLeft`, `mouthSmileRight`, `mouthPucker`, `mouthFunnel`, `browInnerUp`, `browDownLeft`, `browDownRight`, visemes).
- **AUX09-06 (GLB Export & Studio Integration)**: Export `zeca-v3.blend`, `public/assets/avatars/zeca/v3/zeca-v3.glb`, manifest, rig map, and expression map; load seamlessly in `SceneHost` and `MotionStudio` / `HeadLab` via `zeca-v3-loader.ts`.
- **AUX09-07 (Visual Iteration & Quality Gates)**: Inspect Blender & Three.js renders across iterative cycles; pass `avatar:validate:zeca`, `lint`, `typecheck`, `test`, `build`, `check:governance`, and `test:e2e`.

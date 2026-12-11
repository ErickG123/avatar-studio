# AF-AUX-09 — Hair Reconstruction Report

## Method
- Extracted a fitted scalp cap (`Zeca_HairCap`) from the upper/posterior skull of `GEO-body_male_stylized` while excluding ear vertices (`abs(v.co.x) < 0.082` at ear height) and applied `Solidify` (`0.014m`) + `Subsurf` (`levels = 1`).
- Built 6 tapered volumetric 3D Bézier quiff locks (`Zeca_HairLock_1..6`) sweeping upward, backward, and laterally across the crown (`tools/avatar-pipeline/hair/sculpt_hair.py`), alternating `Zeca_Hair` and `Zeca_HairHighlight` PBR materials.
- Bound hair cap, hair locks, and eyebrows to `Bone | head` via 100%-weight vertex groups + `Armature` modifier.

## Visual Evidence
- [AF-AUX-09-zeca-v3-hair-closeup.png](./screenshots/AF-AUX-09-zeca-v3-hair-closeup.png)

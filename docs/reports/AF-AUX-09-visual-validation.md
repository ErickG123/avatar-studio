# AF-AUX-09 — Visual Validation Report

## Iterative Visual Refinement Summary
1. **Iteration 1**: Initial Blender V3 build exported `20 meshes, 51 bones, 7 shape keys`, but `BONE` parenting caused offset transforms on eyes/rings and polygon-index assignment caused jagged chest/pelvis borders.
2. **Iteration 2**: Replaced `BONE` parenting with `ARMATURE` modifiers + 100%-weight vertex groups and extracted `Solidify` + `Subsurf` armor shells. Revealed original bundle offset between `GEO-body_male_stylized` and `eye.L/R`, ear-vertex capture in hair cap, and horizontal torus ring tilt.
3. **Iteration 3**: Centered eye bounds at socket coordinates `(±0.0423, -0.104, 1.643)`, excluded ears from hair cap, shrinkwrapped eyebrows to brow ridge (`y ~ -0.146`), and sliced arm cuffs perpendicular to the A-pose arm axis.
4. **Iteration 4 (Final)**: Scaled eyeballs to `0.54` (`y = -0.105`) and cleared custom split normals (`customdata_custom_splitnormals_clear()`) for smooth organic skin and suit shading (`25 meshes, 1 armatures, 51 bones, 7 shape keys`).

## Captures
- [AF-AUX-09-zeca-v3-front.png](./screenshots/AF-AUX-09-zeca-v3-front.png)
- [AF-AUX-09-zeca-v3-three-quarter.png](./screenshots/AF-AUX-09-zeca-v3-three-quarter.png)
- [AF-AUX-09-zeca-v3-face-closeup.png](./screenshots/AF-AUX-09-zeca-v3-face-closeup.png)
- [AF-AUX-09-zeca-v3-hair-closeup.png](./screenshots/AF-AUX-09-zeca-v3-hair-closeup.png)

# AF-AUX-09 — Rigging & Morphs Report

## Skeleton & Binding
- Generated `Zeca_V3_Rig` (`Zeca_V3_Armature`) with **51 canonical `Bone | *` bones** matching AvatarForge Studio's retargeting contract (`hips`, `spine`, `chest`, `neck`, `head`, `clavicleLeft/Right`, `upperArmLeft/Right`, `lowerArmLeft/Right`, `handLeft/Right`, 5 articulated 3-bone finger chains per hand, `thighLeft/Right`, `shinLeft/Right`, `footLeft/Right`, `toeLeft/Right`).
- Bound `GEO-body_male_stylized` with `ARMATURE_AUTO` smooth skinning.
- Bound rigid accessories (eyes, hair cap, 6 hair locks, 2 eyebrows, neck collar, collar rim, chest plate, deltoids, 6 arm/wrist cuffs, pelvis shell) via `parent_type = "OBJECT"`, identity `matrix_parent_inverse` after `transform_apply`, 100%-weight vertex groups, and `ARMATURE` modifiers.

## Export Validation
- `npm run avatar:validate:zeca` re-imported `public/assets/avatars/zeca/v3/zeca-v3.glb` in Blender 4.2.3 LTS and reported:
  `Validated GLB: 25 meshes, 1 armatures, 51 bones, 7 shape keys`

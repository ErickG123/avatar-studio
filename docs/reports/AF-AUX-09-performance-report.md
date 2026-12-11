# AF-AUX-09 — Performance Report

## Asset Footprint (`zeca-v3.glb`)
- **File**: `public/assets/avatars/zeca/v3/zeca-v3.glb`
- **Size**: `2,573,244` bytes (~2.45 MB)
- **Scene graph**: 25 meshes, 1 armature (`Zeca_V3_Rig`), 51 bones, 7 facial shape keys (`Basis`, `blinkLeft`, `blinkRight`, `jawOpen`, `mouthSmileLeft`, `mouthSmileRight`, `browInnerUp`)

## Offline Blender Pipeline Execution
- `avatar:build:zeca` + `avatar:export:zeca` + `avatar:validate:zeca` + `avatar:render:zeca` (64 Cycles/EEVEE samples across 4 views): completed in ~18–21s total on Windows 11.
- GLB re-import validation in Blender 4.2.3 LTS: `0.19s`.

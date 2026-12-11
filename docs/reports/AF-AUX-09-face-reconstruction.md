# AF-AUX-09 — Face Reconstruction Report

## Method
- Replaced primitive-sphere head assembly with the continuous CC0 `GEO-body_male_stylized` facial topology (`tools/avatar-pipeline/modeling/base_import.py`).
- Applied custom split-normal clearing + smooth polygon shading (`customdata_custom_splitnormals_clear()` + `use_smooth = True`).
- Oriented and scaled CC0 eyeball meshes (`GEO-body_male_stylized.eye.L` / `.eye.R`) to `0.54` scale at socket centers `(±0.0423, -0.105, 1.643)` with a procedural radial blue iris + limbal ring + sclera shader (`make_iris_material` using `ShaderNodeTexCoord -> Generated`).
- Added thick, arched dark-brown eyebrows (`Zeca_Brow_L`, `Zeca_Brow_R`) shrinkwrapped (`offset = 0.0045`) onto the brow ridge (`tools/avatar-pipeline/hair/sculpt_hair.py`).
- Added subtle youthful smile corner lift and 7 facial Shape Keys (`Basis`, `blinkLeft`, `blinkRight`, `jawOpen`, `mouthSmileLeft`, `mouthSmileRight`, `browInnerUp`) in `tools/avatar-pipeline/rigging/build_rig_and_morphs.py`.

## Visual Evidence
- [AF-AUX-09-zeca-v3-face-closeup.png](./screenshots/AF-AUX-09-zeca-v3-face-closeup.png)

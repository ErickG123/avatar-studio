# AF-AUX-09 — Armor Reconstruction Report

## Method
- Kept `GEO-body_male_stylized` as a clean continuous base (skin above `z = 1.485`, white ceramic suit `0.13 < z <= 1.485`, deep-blue/white boots `z <= 0.13`).
- Extracted smooth conformed armor shells via `_extract_conformed_shell` (`Solidify` + `Subsurf` level 1) in `tools/avatar-pipeline/armor/build_armor.py`:
  - `Zeca_NeckCollar` (`blueArmor`) + `Zeca_CollarRim` (`whiteArmor` torus rim).
  - `Zeca_ChestPlate` (`blueArmor` curved upper-chest V-plate).
  - `Zeca_Deltoid_L` & `Zeca_Deltoid_R` (`whiteArmor` shoulder caps).
  - `Zeca_BicepRing_L/R`, `Zeca_ElbowRing_L/R`, `Zeca_WristCuff_L/R` (`blueArmor` bands sliced perpendicular to the A-pose arm axis).
  - `Zeca_PelvisShell` (`blueArmor` hip/pelvis shell with front white inlay cutout).

## Visual Evidence
- [AF-AUX-09-zeca-v3-front.png](./screenshots/AF-AUX-09-zeca-v3-front.png)
- [AF-AUX-09-zeca-v3-three-quarter.png](./screenshots/AF-AUX-09-zeca-v3-three-quarter.png)

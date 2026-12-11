# AF-AUX-09 — Previous Implementation Audit (AF-AUX-08)

## 1. What Was Actually Implemented in AF-AUX-08
- **Strategy**: Pure TypeScript Loop subdivision (`v2/subdivision.ts`) + lofted `SkinnedMesh` body (`v2/body-sculptor.ts`) + `v2/face-sculptor.ts` + `v2/hair-sculptor.ts` + `v2/armor-conformer.ts`.
- **No external humanoid mesh** was tested or imported in AF-AUX-08.
- **Visual Regressions / Limitations Observed in AF-AUX-08**:
  1. **Head & Face**: Reused the polar-sphere `createFaceGeometry` cage, producing a narrow/oval cranium, flat facial plane, and sleepy half-closed upper eyelids.
  2. **Hair**: Swept locks still appeared as separated strips over an ellipsoid cap on the forehead.
  3. **Body Proportions**: The torso and arms became overly narrow/tubular (`rx: 0.056`), losing athletic volume and stylized silhouette.
  4. **Armor**: Chest plate and pelvic band remained simple extruded/projected strips with sharp horizontal cutoffs rather than tailored, organic armor.

## 2. Preservation
- `ZECA_V1_MASCOT_PRESET` (`AF-AUX-05`), `LEGACY_MASCOT_PARAMETERS` (`AF-AUX-04`), and `ZECA_MASCOT_PRESET` (`AF-AUX-08` V2) are all preserved as selectable presets while **Zeca V3** introduces the hybrid CC0-base + Blender-sculpted `.glb` asset pipeline.

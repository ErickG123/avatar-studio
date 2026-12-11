# AF-05 mascot refinement report

## Summary

Refactored the original monolithic mesh builder into reusable geometry, material, head, face, hair, torso and limb modules. The default mascot now has a tapered face, larger blue eyes with eyelid/orbital depth and catchlights, defined brows, a swept extruded quiff with directional strands, a sculpted white chest shell with cobalt inlay, rounded armor plates, longer segmented limbs and anatomically smaller hands. Material response uses adjusted `MeshStandardMaterial` PBR values for skin, hair, porcelain armor and blue metal.

The canonical camera-facing +Z coordinate and `Head module`/facial mesh names remain stable. Limb groups now carry canonical `Bone | ...` names for upper arms, lower arms, hands, thighs, shins, feet, toes and finger joints. The mascot remains deterministic and local; reference image data is not loaded at runtime or published.

## Modules

- `src/app/engines/avatar/mascot/mascot-materials.ts`
- `src/app/engines/avatar/mascot/mascot-geometry.ts`
- `src/app/engines/avatar/mascot/mascot-head.ts`
- `src/app/engines/avatar/mascot/mascot-face.ts`
- `src/app/engines/avatar/mascot/mascot-hair.ts`
- `src/app/engines/avatar/mascot/mascot-torso.ts`
- `src/app/engines/avatar/mascot/mascot-limbs.ts`
- Composition/parameters: `procedural-mascot.ts` and `procedural-mascot.model.ts`.

## Visual decisions and limitations

The overall palette, swept brown hair, big blue eyes, youthfully tapered face and white/cobalt futuristic armor follow the local reference. The tablet, outdoor scenery and exact pose were intentionally omitted. Geometry is rounded and layered but remains a rigid named-group assembly; skin weights, facial morph targets and live rig deformation still need later work. Front/side/back/three-quarter local browser screenshots are recorded under `docs/reports/screenshots/AF-05-mascot-*.png`.

## Verification

Automated results are recorded in the active AF-19 report after its full repository gate. Focused avatar unit tests and the four-view browser scenario passed during this refinement.

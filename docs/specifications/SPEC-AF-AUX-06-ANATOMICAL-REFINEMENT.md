# SPEC-AF-AUX-06 — Zeca Anatomical Refinement & Armor Integration

## 1. Context & Goal

Phase AF-AUX-05 established the exclusive Zeca preset, improved head/face/eye/brow sculpting, rebuilt swept hair, and replaced the boxy chest sticker with a contoured chest plate. However, the body still reads partly like an articulated capsule/sphere toy rather than a stylized humanoid wearing anatomically integrated futuristic armor.

AF-AUX-06 evolves the procedural mascot into a cohesive, organic, studio-rendered stylized humanoid while preserving all canonical rig bones, facial expressions, MediaPipe retargeting, and recoverable prior presets (`AF-AUX-04` legacy and `AF-AUX-05` Zeca v1).

## 2. Requirements

- **AUX06-01 (Preset Versioning)**: Preserve `LEGACY_MASCOT_PARAMETERS` (AF-AUX-04) and `ZECA_V1_MASCOT_PRESET` (AF-AUX-05) as selectable presets alongside `ZECA_MASCOT_PRESET` (AF-AUX-06 v2).
- **AUX06-02 (Anatomical Proportions)**: Elongate legs (~10–12%), moderately elongate torso (~4%), increase hand scale (~8%), reduce exposed joint sphere volume, and define waist taper while updating all `Bone | *` child joint positions accordingly.
- **AUX06-03 (Continuous Anatomical Loft Surfaces)**: Implement `anatomical-loft-generator.ts` to build smooth, variable-elliptical-cross-section lofted `BufferGeometry` volumes with finite normals and closed caps for torso, deltoid shoulder caps, upper arms, forearms, thighs, calves, and contoured chest armor.
- **AUX06-04 (Torso, Chest, Collar, Abdomen & Pelvis)**: Broad contoured blue metallic upper-chest armor wrapping over pectorals toward collar and shoulders; integrated white curved abdomen; defined waist; predominantly blue metallic pelvic/hip shell with curved leg cutouts (no standalone belt ring or circular core).
- **AUX06-05 (Shoulders, Arms, Hands, Legs & Boots)**: Curved deltoid-hugging shoulder plates; tapered lofted arms with subtle metallic blue rings; less-exposed elbow/knee joints; proportional gloved hands with smooth phalanges preserving all finger bones; elongated lofted thighs & calves with integrated boots.
- **AUX06-06 (Localized Head & Hair Refinement)**: Slightly stronger jaw/chin definition, thicker expressive brows, softer natural non-parallel hair flow variation (varied curvature, thickness, length) without breaking determinism.
- **AUX06-07 (Studio PBR Environment)**: Integrate procedural `RoomEnvironment` + `PMREMGenerator` in `SceneHost` (disposed cleanly on teardown) for realistic studio reflections on ceramic white and metallic blue armor without external HDRIs.
- **AUX06-08 (Comparison Studio & Validation Poses)**: Support Zeca v2 / Zeca v1 / Legacy preset switching, `torsoCloseUp` camera, and validation poses including `armsUp`, `closedFists`, and `openHands` in addition to `neutral`, `aPose`, `tPose`, `crossedArms`, `handNearChin`, `wave`, `pointing`, `presentation`, `smile`.
- **AUX06-09 (Rig, Motion Capture & Performance)**: Preserve all `Bone | *` identifiers, facial channels, and retargeting contracts; measure and report FPS, frame time, draw calls, meshes, vertices, and triangles.

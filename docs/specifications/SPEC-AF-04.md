# SPEC-AF-04 — Canonical avatar and rig contracts

## Requirements

1. **AF04-01 Domain types:** define `AvatarDefinition`, `AvatarInstance`, `AvatarRig`, `BoneId`, `BonePose`, `ExpressionId`, `RigCapabilities`, `AvatarSource`/provider, `CoordinateConvention`, and `AssetManifest` in `*.model.ts` modules. Domain types do not import Angular or Three.js.
2. **AF04-02 Canonical frame:** internal rig uses meters, right-handed coordinates, Y-up, +Z front, local bone transforms, and explicitly named camera/world/provider frames plus a coordinate transform contract.
3. **AF04-03 Hierarchy:** canonical root/hips/spine/chest/neck/head, clavicles/arms/forearms/hands, thighs/shins/feet/toes, five three-joint finger chains per hand (thumb metacarpal/proximal/distal), optional eyes and jaw.
4. **AF04-04 Rest and limits:** each bone has a reproducible rest `BonePose`, unit quaternion, local longitudinal/flexion/abduction/twist axes and local rotation limits.
5. **AF04-05 Validation:** reject duplicate IDs, missing parents, cycles, multiple roots, non-finite transforms, non-unit quaternions/axes, and invalid rotation bounds.
6. **AF04-06 Provider maps:** record source frame, target frame, index/name key type, handedness, source landmark mapping and omitted canonical bones for each declared tracking provider. Hand mapping resolves the returned anatomical handedness explicitly. Face blendshape names map to canonical expression IDs.
7. **AF04-07 Coordinate adapter:** provide pure, tested point/rotation conversion using explicit translation, rotation and scale between named frames.
8. **AF04-08 Rig adapter contract:** expose `setPose`, `setExpressions`, `reset`, `update`, and `dispose`. Providers must state available capabilities; incomplete rigs need not claim absent face/hand capabilities.
9. **AF04-09 Rig debug:** expose a localized selectable bone diagram and a local-axis rotation control; the control edits domain pose values without leaking Three.js details into the UI.

## Contracts and errors

- Canonical contract and validator live in `src/app/engines/avatar/`; debug presentation lives in `src/app/features/rig-lab/`.
- Provider mappings are explicitly keyed by `providerId`; MediaPipe hand maps are split by `left` and `right` handedness. Mapping never assumes viewer-relative left/right.
- `convertPose` throws clear errors for non-finite values, zero scale, identical source/target frames, or a zero quaternion. Coordinate adaptation is explicit; VRM data is never assigned canonical transforms without a provider adapter.
- A valid rig has one root, unique IDs, all parents present and no parent cycles.

## Acceptance

- Unit tests prove stable neutral poses, unique acyclic hierarchy, transform validation, mirrored ID symmetry, coordinate conversion, and left/right provider mapping.
- Browser test edits a local rotation, confirms the diagram responds, checks capability/status copy, captures the screen, and runs axe.
- UI state contains domain contracts only and does not depend on Three.js object types.

## Non-goals

No final mascot geometry, VRM import/export, retargeting, tracking inference, expression solver, animation blending, persistence, or renderer-backed skeleton skinning. Those are implemented by later phases using these contracts.

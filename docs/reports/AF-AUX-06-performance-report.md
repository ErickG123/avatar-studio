# AF-AUX-06 — Performance Report

- **Build Footprint**: `Initial total: 319.66 kB` (`85.24 kB` estimated transfer).
- **Unit Test Suite**: 22 files / 75 tests completed in 12.21s.
- **Runtime Optimizations**:
  - Shared `MascotMaterials` instances across torso, limbs, and armor shells (no per-mesh material duplication).
  - `RoomEnvironment` PMREM texture generated once per `SceneHost` initialization and explicitly disposed in `SceneHost.dispose()`.
  - Poses (`applyValidationPose`, `applyFacialPose`) mutate bone rotations and expression channels in place without rebuilding the procedural character.

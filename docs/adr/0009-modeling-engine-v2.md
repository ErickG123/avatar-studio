# ADR-0009: Modeling Engine V2 (Continuous SkinnedMesh + Loop Subdivision)

- **Status**: Accepted
- **Context**: V1 procedural modeling (AF-AUX-04..06) used separate ellipsoids and lofted segments with exposed spherical joints, limiting visual cohesion and organic animation.
- **Decision**: Introduce `AvatarModelingEngine V2` under `src/app/engines/avatar/v2/` using:
  1. A single `AnatomyDefinition` source of truth for both geometry and `Skeleton` bone rest poses.
  2. Pure TypeScript attribute-preserving Loop subdivision (`subdivideLoop`) over clean humanoid & hair control cages.
  3. Continuous `SkinnedMesh` binding (`skinIndex` / `skinWeight`) with `Skeleton` + `Bone` hierarchy compatible with `Bone | *` motion retargeting and `GLTFExporter`.
  4. Surface-conformed armor shells projected directly from the anatomical surface.
  5. Full coexistence with V1 (`ZECA_V1_MASCOT_PRESET`, `LEGACY_MASCOT_PARAMETERS`).
- **Consequences**: Zero new runtime dependencies, deterministic browser-local generation, `.glb` export/re-import support, and seamless motion capture compatibility.

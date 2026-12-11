# AF-AUX-09 — Motion Integration Report

## Integration Architecture
- Added `src/app/engines/avatar/zeca-v3-loader.ts` (`loadZecaV3Mascot`, `prepareZecaV3Root`, `applyFacialPoseToZecaV3`) to load `assets/avatars/zeca/v3/zeca-v3.glb` via `GLTFLoader` and map morph targets (`blinkLeft`, `blinkRight`, `jawOpen`, `mouthSmileLeft`, `mouthSmileRight`, `browInnerUp`) and the `Head module` inspection marker onto `Bone | head`.
- Wired `SceneHost.loadZecaV3()`, `SceneHost.setFacialPose()`, and `SceneHost.setFusedMotion()` (`src/app/engines/rendering/scene-host.ts`) so both procedural V1/V2 avatars and the Zeca V3 hybrid GLB respond to `applyFusedMotionToMascot` (`Bone | *` transforms) and facial morph weights.
- Added `Zeca v3 (AF-AUX-09 Hybrid GLB)` (`zecaV3`) option in `HeadLabPageComponent` alongside `Zeca v2`, `Zeca v1`, and `Legacy`.
- Added unit test `src/app/engines/avatar/v2/zeca-v3-loader.spec.ts`.

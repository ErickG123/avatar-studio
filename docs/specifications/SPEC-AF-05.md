# SPEC-AF-05 — Deterministic procedural mascot

## Requirements

1. **AF05-01 Private visual guidance:** use `referencias/mascote-original.png` only as local design guidance. Never load it in the renderer, copy it under `public/`, or send it to a service.
2. **AF05-02 Procedural first boot:** construct the complete Corporate Tech Mascot v2 using local TypeScript and Three.js geometry; the dashboard must not require a downloaded 3D model.
3. **AF05-03 Identity:** create a stylized human face with blue eyes, brown swept hair, brows and a subtle smile; white armor with cobalt accents and dark joints; gloves and coherent boots.
4. **AF05-04 Modules:** provide separate head, face, hair, torso/armor, limb, material-factory and composition modules with rig-named bone groups and configurable shoulder width, head/eye scales, hair volume, height in meters and deterministic seed.
5. **AF05-05 Geometry quality:** combine shaped volumes and articulated detail rather than presenting only primitive spheres/capsules/boxes. Keep back and lower-body design original because the reference is cropped and obscured.
6. **AF05-06 Determinism and validation:** same seed/configuration must produce stable structure; reject non-finite or non-positive dimensions; geometry remains owned by the Three.js scene lifecycle.
7. **AF05-07 Visual evidence:** capture actual dashboard screenshots for front, side, back and three-quarter views when local browser WebGL permits.

## Contracts and errors

`MascotParameters` in `src/app/engines/avatar/procedural-mascot.model.ts` uses meters and a finite numeric seed. `createProceduralMascot()` throws `RangeError` for invalid dimensions and returns an owned Three.js `Group`. `SceneHost.dispose()` owns disposal after the group joins its scene. The seed controls a small deterministic cobalt tint variation; geometry topology and proportions stay stable.

## Acceptance

- Avatar is present on dashboard boot without fetching a character model.
- Unit tests cover deterministic module naming, required body parts, parameter validation and metric scaling.
- E2E captures four camera views; visual review confirms recognizable blue/white identity and full-body silhouette.
- Mascot source image remains ignored and absent from public output.

## Non-goals

No photo texture, external image/model generator, downloaded character model, final production topology, skinned rig, hand animation or tracking integration. These are separate phases.

## Known design choices

The supplied image shows a waist-up character holding a tablet in a roadside scene. The generated avatar omits the tablet and scene. Its back, lower legs and boots are original design extensions and are not claimed to match unseen reference details.

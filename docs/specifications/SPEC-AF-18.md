# SPEC-AF-18 — Scene Studio

## Requirements

- AF18-01: Provide schema-versioned and validated scene recipes for a studio, generic manga stage, corporate-future environment and local custom scene.
- AF18-02: Provide solid, transparent-checkerboard and chroma backgrounds, camera choices and bust/full-body framing without network assets.
- AF18-03: Allow optional bounded aura/particle presentation effects and honor reduced-motion preferences.
- AF18-04: Import local PNG/JPEG/WebP background images up to 10 MB, reject other inputs, and revoke replaced/removed URLs on teardown.
- AF18-05: Save/load validated presets in local IndexedDB.
- AF18-06: Offer accessible fullscreen presentation and an explicit exit action; document OBS browser/window capture and avoid virtual-camera claims.
- AF18-07: Switching scene recipes must not reset tracking state.

## Contracts and errors

`SceneRecipe` schema version 1 contains camera, framing, background mode/color, effect toggles and update time. `parseSceneRecipe` rejects invalid identity, versions, enum values, colors, timestamps and effects. IndexedDB errors are visible in the UI. Unsupported/oversized images are rejected; object URLs are revoked on replacement, clear and destroy.

## Acceptance

Scene/background controls change the real local Three.js character preview; recipes persist locally; chroma/transparency are visibly distinct; presentation enters/exits fullscreen; effects are bounded and disabled for reduced motion; no external asset is required.

## Non-goals

Virtual camera output, third-party logos, network image search, video backgrounds, environment-map downloads and tracking lifecycle ownership.

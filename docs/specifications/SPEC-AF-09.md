# SPEC-AF-09 — Local GLB/VRM import and GLB export

## Requirements

1. **AF09-01 Local GLB/VRM:** accept only locally selected binary `.glb`/`.vrm` files up to 100 MiB; reject unsupported extensions, empty/oversized files and malformed GLB v2 containers.
2. **AF09-02 No implicit fetch:** inspect the GLB JSON chunk and reject external buffer/image URIs before GLTFLoader parsing. Separate `.gltf` packages are rejected until all resources can be explicitly bundled.
3. **AF09-03 VRM plugin:** register VRMLoaderPlugin and report whether VRM extension metadata is present; a plain GLB remains an imported GLB.
4. **AF09-04 Safe fallback:** parse failure does not mutate/destroy the procedural avatar. Imported scene resources expose explicit disposal.
5. **AF09-05 Export:** export local procedural geometry as binary GLB through GLTFExporter, download with `.glb`, and release temporary GPU resources/object URLs.
6. **AF09-06 Metadata:** report file name/size, mesh/bone counts and morph-target presence; incomplete rig capabilities must not be silently claimed.
7. **AF09-07 Verification:** browser round-trip exports the authored procedural fixture and reimports it locally; document VRM-specific and rigging limitations.

## Contracts and errors

`importAvatarFile(File)` validates extension, size and GLB container, rejects external resources, runs GLTFLoader with VRMLoaderPlugin and returns `{ info, scene, dispose }`. It throws typed `RangeError` for size and `TypeError` for malformed/unsupported content. `exportSceneToGlb(Group)` returns an `ArrayBuffer` or throws if exporter returns JSON. GLB is the only export extension; VRM export is deliberately absent.

## Acceptance and limitations

- Offline E2E exports the procedural mascot to GLB and reloads it through the local importer.
- Imported model metadata is reported, and local import failures leave the default scene untouched.
- The importer currently validates local GLB/VRM containers but has no authored VRM fixture in the repository. VRM-specific bone/expression retarget mapping and round-trip validation are pending.
- Export currently covers static procedural meshes/materials only; no skinned hand geometry, animations or morph targets are yet attached to the mascot.

## Dependency

`@pixiv/three-vrm@3.6.1` is exact-pinned, MIT-licensed, and declares peer dependency `three >=0.137`, compatible with repository Three.js 0.187.0. The dependency is optional to procedural generation but bundled with the application loader.

## Non-goals

No automatic network access, external glTF resource fetching, VRM export, file-system-wide scanning, cloud upload or public model hosting.

# AF-09 implementation report

**Status: PASS COM RESSALVAS** — local GLB/VRM import path, strict GLB safety checks, procedural-to-GLB export, metadata reporting and an offline browser round-trip are implemented. VRM-specific fixture/rig validation and animated/skinned export remain open.

## Baseline

- AF-00 through AF-08 software gates passed.
- Checked `@pixiv/three-vrm@3.6.1`: MIT license and `three >=0.137` peer range; exact installed Three.js is 0.187.0. `npm install --save-exact` added the package and six transitive modules, with audit reporting zero vulnerabilities.
- Local existing model recipe/mascot remain the fallback. No external model source is accessed by import.

## Implemented

- `importAvatarFile()` accepts a local File, limits to 100 MiB, checks GLB v2 magic/version/JSON chunk and rejects non-data external buffer/image URIs before GLTFLoader can request them. Only binary `.glb`/`.vrm` is accepted; `.gltf` is rejected because associated files cannot yet be bundled explicitly.
- GLTFLoader registers VRMLoaderPlugin. Import returns scene and basic metadata: mesh count, skin bone count, morph presence and VRM extension presence. Caller receives explicit scene disposal.
- Creator accepts local GLB/VRM from a file picker and reports import metadata/errors without replacing the procedural scene on failure.
- `exportSceneToGlb()` uses GLTFExporter binary mode. Creator downloads current recipe dimensions/seed as `.glb` and releases temporary mascot geometry/materials after serialization.
- Playwright exports the generated procedural mascot, reads the actual downloaded file, reimports it as a local GLB and continues recipe/library persistence. Evidence: [AF-09-glb-io.png](screenshots/AF-09-glb-io.png).

## Files

- `src/app/engines/avatar/avatar-io.model.ts`, `avatar-io.ts`.
- Creator feature, package manifest/lock, E2E and translations.
- SPEC-AF-09, architecture, traceability, pending work and this report.

## Commands and results

| Command | Result |
|---|---|
| `npm run format:check` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS — 8 files, 24 tests |
| `npm run build` | PASS |
| `npm run build:pages` | PASS |
| `npx playwright test -g "creator saves a validated recipe" --workers=1` | PASS — actual procedural GLB export/import and recipe persistence |
| `npm run test:e2e` | PASS — 12 browser tests, including actual GLB export/reimport and creator persistence |
| `npm run check:governance` | PASS — 19 checks |
| `npm audit --audit-level=moderate` | PASS — zero vulnerabilities |

## Limitations and manual checks

- A valid third-party VRM file was not available as a local fixture. Confirm VRM extension parsing, canonical skeleton mapping, pose/expression support and licensing manually with an authorized local fixture.
- Imported model is inspected and disposed after metadata extraction; it is not yet installed into the main viewport. The active procedural mascot therefore remains unchanged.
- No VRM export exists. GLB export is static because current mascot meshes have no attached production skinning or animations. Rig incompleteness is visible through zero bones/morph metadata and not represented as fully rigged.
- Manually import a known GLB and VRM with no external URIs, then try malformed, oversized and external-URI files; confirm the mascot remains available after each rejected file.

## Next phase

AF-10 may proceed to explicit camera setup/permission controls. Complete VRM fixture validation and viewport installation before claiming interchange completeness.

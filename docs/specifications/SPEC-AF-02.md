# SPEC-AF-02 — Offline vision asset provisioning

## Requirements

1. **AF02-01 Runtime pin:** use exact `@mediapipe/tasks-vision` 1.3.0 (Apache-2.0) and copy the four packaged WASM files without renaming.
2. **AF02-02 Model pin:** provision hand, face, and pose-lite task bundles from versioned official Google Cloud Storage URLs. Record expected bytes, SHA-256, source, purpose, license evidence, and redistribution policy in `scripts/assets-manifest.json`.
3. **AF02-03 Integrity:** accept an existing file only when size and SHA-256 match. Download via HTTPS to a same-directory temporary file, use a 45 second timeout, at most two retries, maximum 50 MiB, and atomically rename only after verification. Do not bypass TLS.
4. **AF02-04 Offline runtime:** models and WASM are loaded from same-origin `public/assets/vision`, resolved relative to `document.baseURI`; no runtime CDN is introduced. The directory is ignored by Git.
5. **AF02-05 Verification:** `npm run assets:verify` exits unsuccessfully with actionable instructions if any required model/WASM file is missing or invalid. CI provisions then verifies assets before builds.
6. **AF02-06 Idempotence:** `npm run assets:prepare` reuses files that match the manifest and replaces invalid files.
7. **AF02-07 Privacy:** the private mascot reference is never read or transmitted by provisioning scripts.

## Contracts and errors

- Manifest schema: `scripts/assets-manifest.json`, schema version 1.
- Destination: `public/assets/vision/`; only named WASM files and three model files are copied there.
- CLI: `npm run assets:prepare` and `npm run assets:verify`.
- Network failures, TLS/HTTP failures, timeout, size/hash mismatch, missing package WASM, and unknown CLI mode return nonzero with `[assets]` context. Temporary files are removed.
- `resolveVisionAssetUrl(baseUri, file)` only resolves manifest-listed filenames and supports an app served below a path prefix.

## Acceptance cases

- A second prepare reports verified existing model files and does not request their URLs.
- Corrupting a model causes verification failure; prepare repairs it from the pinned source.
- All assets are same-origin and available after provision, including with `/avatarforge-studio/` base href.
- Missing assets cause CI verification failure with manual placement instructions.
- A clean/offline clone may copy pinned files manually into the destination and run `npm run assets:verify`.

## License and redistribution

The MediaPipe hand model card and Google BlazePose / face model cards state Apache License 2.0. Sources and links are listed in the manifest. SHA-256 values provide integrity checks only, not signatures or publisher identity. Model files are intentionally excluded from version control and are not hosted by this project. Any future external redistribution must retain required notices and re-review upstream model-card terms. No example avatar is included because it is not required for this phase.

## Non-goals

- Running inference, requesting camera permission, tracking a person, or generating the procedural avatar.
- Uploading the private mascot image or user camera data.
- Replacing the procedural Three.js generation path with a model service.
- Public redistribution or hosting of binary model assets.

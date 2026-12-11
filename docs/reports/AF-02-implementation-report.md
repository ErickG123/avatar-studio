# AF-02 implementation report

**Status: PASS** — pinned local MediaPipe assets, integrity checking, idempotent provisioning, subdirectory URL resolution, and offline/manual placement instructions are implemented. All local gates pass.

## Baseline

- AF-00 and AF-01 reports/gates passed. Runtime started with no vision processing and the private mascot file remained ignored.
- Added `@mediapipe/tasks-vision` 1.3.0, Apache-2.0; install resolved to 482 audited packages, with zero vulnerabilities.
- Official model documentation links the Hand, Face, and Pose tasks to their task bundles. Their linked Google model cards state Apache-2.0. Each pinned bundle is unmodified and ignored by Git. SHA-256 pins verify byte integrity only and are not signed attestations.

## Implemented

- ESM CLI `scripts/assets.mjs` supports `assets:prepare` and `assets:verify` with HTTPS-only requests, 45-second timeout, two retries, 50 MiB limit, temporary downloads, size/hash checks and atomic rename.
- Manifest `scripts/assets-manifest.json` records package/runtime files, source URLs, task model versions, hashes, byte counts, purpose, license statements and redistribution constraints.
- WASM files are copied from the exact installed package version without renaming. Model files are provisioned to ignored `public/assets/vision/` and reused only when hash and byte count validate.
- `resolveVisionAssetUrl` resolves a closed set of filenames relative to base URI, including `/avatarforge-studio/`.
- CI provisions and verifies assets before validation. Node integration tests cover valid reuse, corruption detection/repair and missing-file guidance.
- README and this phase's specification provide online and manual offline setup. No sample avatar was added. No mascot or camera content is touched.

## Files

- `scripts/assets.mjs`, `scripts/assets-manifest.json`, `scripts/assets.test.mjs`.
- `src/app/core/assets/asset-url.ts`, `asset-url.spec.ts`.
- `.gitignore`, `package.json`, `package-lock.json`, `eslint.config.js`, `.github/workflows/validate.yml`, `README.md`.
- `docs/specifications/SPEC-AF-02.md`, `docs/adr/0006-local-vision-assets.md`, `docs/architecture/overview.md`, `docs/traceability.md`, `docs/pending-work.md`.

## Commands and results

| Command | Result |
|---|---|
| `npm ci` | PASS — 481 packages installed, 0 vulnerabilities |
| `npm run assets:prepare` | PASS — downloaded 3 models and copied 4 WASM files |
| `npm run assets:verify` | PASS — verified all 7 local assets |
| `npm run format:check` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS — 2 files, 4 tests |
| `npm run test:assets` | PASS — 2 integration tests for reuse/idempotence, corruption/repair, and missing-file guidance |
| `npm run build` | PASS |
| `npm run build:pages` | PASS — output retained `<base href="/avatarforge-studio/">` and copied a model into browser output |
| `npm run test:e2e` | PASS — 5 browser tests |
| `npm run check:governance` | PASS — 19 governance checks |
| `npm audit --audit-level=moderate` | PASS — 0 vulnerabilities |

## Decisions and limitations

- Asset binaries are local-only and omitted from Git. CI downloads official binaries and validates them; a completely offline CI runner must pre-stage the files.
- Model licenses are stated as Apache-2.0 in linked Google model-card PDFs. Preserve applicable attribution and notices. This project does not redistribute the model binaries.
- No asset signature verification is claimed. No runtime model loading, inference, webcam interaction, or tracking lifecycle has been implemented yet; those belong to later phases.
- No webcam device validation applies to this provisioning phase. The initial asset scan by ESLint included generated WASM JavaScript; the generated asset directory was excluded from lint and the final lint gate passes.
- GitHub Actions has not been executed remotely; workflow behavior is validated locally through its equivalent commands.

## Manual check

Run `npm ci`, `npm run assets:prepare`, then `npm run assets:verify`. Confirm files appear under `public/assets/vision/`, are absent from `git status`, and `npm run build:pages` copies them beneath `dist/avatarforge-studio/browser/assets/vision/`. On an offline machine, manually stage the exact manifest files and run `npm run assets:verify`.

## Next phase

AF-03 may proceed. It owns the Three.js viewport and renderer lifecycle; asset inference remains optional and local.

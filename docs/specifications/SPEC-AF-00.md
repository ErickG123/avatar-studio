# SPEC-AF-00 — Foundation and SDD governance

## Scope
Initialize a local-first Angular 22 standalone application foundation, repository architecture, reproducible checks, and SDD governance. AF-00 does not implement the avatar, webcam tracking, or downstream features.

## Requirements
- AF00-01: Angular CLI and framework are pinned to 22.0.x; standalone, strict TypeScript, SCSS and router are enabled.
- AF00-02: app bootstraps zoneless with no `zone.js` dependency or polyfill.
- AF00-03: pure algorithms have a dedicated engines boundary separate from Angular feature UI.
- AF00-04: package scripts expose install, start, lint, typecheck, test, E2E, build, Pages build, and governance checks.
- AF00-05: lockfile supports clean `npm ci` installs and contains exact resolved dependency versions.
- AF00-06: GitHub Actions validate PRs and main pushes without publishing; release tags run gates and produce gated artifacts only.
- AF00-07: rules, SDD workflow, ADRs, architecture, specification, report, audit, traceability and pending-work records live in governed locations.
- AF00-08: local reference image is excluded from Git and never copied to public assets.
- AF00-09: static governance check detects missing required docs, zone.js dependency, disallowed files, or Angular imports from engines.
- AF00-10: npm dependencies do not require paid services, backend, Python, Blender, or Rust.

## Contracts
- Boot contract: `src/main.ts` bootstraps standalone `App` through `appConfig`; app configuration provides router and does not enable Zone.js.
- Engine contract: `src/app/engines/**` is framework-independent and cannot import from `@angular/*`.
- Privacy contract: `referencias/mascote-original.png` remains local-only and ignored.
- Release contract: CI artifacts require successful gates; no workflow deploys or publishes.

## Error cases
- Unsupported Node/npm versions fail install/runtime validation.
- Missing npm registry/cache prevents lockfile generation or `npm ci`.
- Missing/modified governance docs fail `check:governance`.
- Browser E2E fails if Chromium is unavailable or the local server cannot bind.

## Acceptance
Clean checkout installs with `npm ci`; lint, typecheck, unit, build, governance, Pages base-href build and applicable E2E pass; CI PR workflow does not publish; no secrets or paid-service requirement.

## Non-goals
No 3D mesh, Three.js scene, avatar rig, webcam access, MediaPipe models, backend, deployment, public release, or generative AI integration.

## Baseline
Initial directory contained only README, master prompt, phase prompts, and reference files. It had no Git metadata, package manifest, application, or previous test baseline. Angular CLI 22.0.2 was globally available. Node 24.16.0 and npm 11.5.2 were present; npm registry access is cache-only and no cached Angular CLI package metadata was available through npm.

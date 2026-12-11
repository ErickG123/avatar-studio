# AF-00 baseline audit

- Initial baseline: package inputs only; no app, manifests, lockfile, or tests.
- Initial host tools: Node v24.16.0, npm v11.5.2, global Angular CLI v22.0.2.
- Initial npm config was `offline=true`; first lock generation was unavailable. Network became available later in this goal turn.
- npm 11's first resolution exposed a TypeScript peer conflict; npm was updated to v12.2.3 and Angular/TypeScript lint packages were pinned to compatible versions.
- npm audit identified advisories in Angular 22.0.x and Vitest 4.0.x. Current pins are patched Angular 22.3.x, CLI/build 22.3.1, and Vitest 4.1.12; final audit: zero vulnerabilities.
- `.agents/` is writable in the current goal environment and now contains rules, skills, and workflow instructions.
- Reference image is gitignored and absent from public assets.
- AF-00 clean install, format, lint, typecheck, unit, builds, E2E, governance, and audit all pass; full evidence is in `docs/reports/AF-00-implementation-report.md`.

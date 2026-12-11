# Repository rules

## Scope and architecture
- Implement only phases authorized by the user and in dependency order. Stop at a failed essential gate.
- Use Angular 22 standalone components, Signals, strict TypeScript, zoneless change detection, and feature-based organization.
- Keep pure algorithms under `src/app/engines`; keep Angular UI/orchestration under `src/app/features` or `core`.
- Keep component templates and SCSS in separate files. Put domain contracts in `*.model.ts`.
- Use English in source; PT-BR and English in UI. No emoji in the UI.
- Do not use unjustified `any`, unchecked casts, secrets, paid mandatory APIs, or fictitious UI metrics.

## Privacy and licensing
- `referencias/mascote-original.png` is private local reference material. Do not copy it to `public`, upload it, or publish derived assets without explicit permission.
- Camera, audio, face, pose, and hand data stay local by default. Request device permissions only after explicit user action.
- Record asset sources, licenses, redistribution limits, and integrity checks before provisioning assets.

## Workflow
- Read this file, `.agents/rules`, `.agents/skills`, the phase prompt, and prior reports before changes.
- Record baseline, numbered requirements, real commands/results, limitations, traceability, and pending work in `docs/`.
- Run lint, typecheck, unit, build, governance, and applicable E2E tests for each phase. Never invent evidence.
- Do not commit, push, deploy, publish, or create public releases without explicit authorization.

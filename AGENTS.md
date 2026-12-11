# Repository instructions

## Scope and architecture
- Follow AF phases in order; implement only the authorized phase.
- Use Angular standalone components, Signals, strict TypeScript, zoneless change detection, and feature-based organization.
- Keep pure algorithms under `src/app/engines`; keep Angular UI and orchestration under `src/app/features` or `core`.
- Keep component templates and SCSS in separate files. Put domain types in `*.model.ts` files.
- Use English in source code and PT-BR/English in user-facing UI. Do not add emoji to UI.
- Do not introduce unjustified `any`, unchecked casts, secrets, paid mandatory APIs, Python, Blender, backend, or Rust in AF-00.

## Privacy and assets
- `referencias/mascote-original.png` is a private, local visual reference. Never copy it into `public`, upload it, or publish derivative assets without authorization.
- Camera and tracking data must remain local by default.

## Workflow
- Read `.agents/rules` and the relevant phase specification before changes.
- Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run check:governance`, and applicable E2E checks.
- Record actual commands and results in `docs/reports`; never invent evidence.
- Do not commit, push, deploy, or publish without explicit authorization.

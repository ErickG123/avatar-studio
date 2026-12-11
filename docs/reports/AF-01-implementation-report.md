# AF-01 implementation report

**Status: PASS** — the navigable shell, PT-BR/EN switching, light/dark themes, lazy route placeholders, keyboard controls, responsive layouts, and WCAG 2.2 AA axe checks are implemented. Dependency installation and quality gates pass on the current worktree.

## Baseline

- AF-00 report and gates passed before this phase.
- Current environment: Node `v24.16.0`, npm `12.2.3`, Angular packages `22.3.x`.
- Dependencies added: Transloco `8.4.0`, PrimeIcons `8.1.0`, Axe Playwright `4.14.1`; exact versions recorded in `package.json`/`package-lock.json`.

## Implemented

- Lazy route shell for Dashboard, Avatars, Creator, Rig Lab, Hand Lab, Face Lab, Pose Lab, Motion Studio, Scenes, Recordings, Settings and Diagnostics.
- Future routes show localized unavailability text and phase; no fake actions or simulated data.
- Collapsible sidebar, toolbar, central workspace/viewport placeholder, inspector, and optional timeline panel.
- Dark default and persisted light/dark theme; PT-BR default and English switching through Transloco with same-origin local translation JSON.
- PrimeIcons glyphs, visible keyboard focus, reduced-motion support, sidebar/timeline shortcuts, theme and navigation controls.
- Global design tokens for typography, spacing, surfaces, elevation, state colors, contrast and themes.
- E2E coverage for all routes, theme and locale switching, keyboard interaction, two required desktop dimensions, and axe scans in dark/light themes and collapsed navigation.
- Actual browser capture: [AF-01-studio-shell.png](screenshots/AF-01-studio-shell.png).

## Files

- `src/app/app.routes.ts`, `src/app/app.config.ts`, `src/app/app.html`, `src/app/app.spec.ts`, `src/app/core/i18n/*`, `src/app/core/theme/*`.
- `src/app/features/studio-shell/*`, `src/app/features/dashboard/*`, `src/app/features/shared-unavailable/*`.
- `src/styles.scss`, `angular.json`, `package.json`, `package-lock.json`, `public/i18n/{pt-BR,en}.json`.
- `e2e/foundation.spec.ts`, `docs/specifications/SPEC-AF-01.md`, `docs/shortcuts.md`, this report, architecture and traceability records.

## Commands and results

| Command | Result |
|---|---|
| `npm ci` | PASS — 480 packages installed, 0 vulnerabilities |
| `npm run format:check` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS — 1 file, 2 tests |
| `npm run build` | PASS — production bundle and three lazy chunks; no budget warnings |
| `npm run build:pages` | PASS — subdirectory base href retained |
| `npm run test:e2e` | PASS — 5 tests, including 11 unavailable routes and three axe scans |
| `npm run check:governance` | PASS — all 19 required docs, rules and workflows found |
| `npm audit` | PASS — 0 vulnerabilities |

The E2E run used installed Chrome 158.0.8127.108. It verified no horizontal overflow at 1024×768 and 1920×1080, all 11 placeholder routes, keyboard operation, locale/theme updates, and zero axe violations. The app does not request a camera or microphone in this phase.

## Limitations

- The central viewport is an explicit placeholder until AF-03; there is no 3D scene or character.
- Feature routes are intentionally unavailable until their planned phases. Settings displays an AF-02+ marker because it spans later feature settings.
- E2E used local installed Chrome; no GitHub Actions run or public deployment occurred.

## Manual check

Run `npm start`, switch the language and theme, collapse navigation with `Ctrl + \\`, toggle the timeline with `Ctrl + Shift + T`, and open the feature routes to confirm their unavailable phase text. The screenshot records the dark PT-BR layout at 1280×800.

## Next phase

AF-02: provision pinned, licensed MediaPipe files locally, verify hashes, and test idempotent offline behavior. No model or private mascot file has been downloaded or transmitted in AF-01.

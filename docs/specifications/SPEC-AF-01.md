# SPEC-AF-01 — Studio shell and design system

## Scope
Create the responsive navigational shell, theme/i18n foundations, feature route placeholders, accessibility behavior, and keyboard shortcuts. Keep future features explicitly unavailable until their phase is implemented.

## Requirements
- AF01-01: Provide a persistent collapsible sidebar with lazy routes for Dashboard, Avatars, Creator, Rig Lab, Hand Lab, Face Lab, Pose Lab, Motion Studio, Scenes, Recordings, Settings, and Diagnostics.
- AF01-02: Every unfinished route clearly states its availability phase and contains no misleading action.
- AF01-03: Provide a toolbar, central workspace/viewport region, right inspector, and optional timeline.
- AF01-04: Use SCSS tokens for type, spacing, surfaces, elevation, states, contrast, and light/dark themes; initialize dark theme and use blue accents.
- AF01-05: Use licensed PrimeIcons glyphs, with accessible names and no emoji icons.
- AF01-06: Provide PT-BR and EN via Transloco; PT-BR is default. Locale control updates visible strings and document language.
- AF01-07: Sidebar, theme, locale, and timeline controls are keyboard operable with visible focus; document shortcuts.
- AF01-08: At 1024x768 and 1920x1080, shell has no horizontal overflow.
- AF01-09: Display no fabricated performance or avatar metrics.
- AF01-10: Route integration and keyboard, locale/theme, viewport, and accessibility behavior are automated in browser tests.

## Contracts
- Routes: `/dashboard`, `/avatars`, `/creator`, `/rig-lab`, `/hand-lab`, `/face-lab`, `/pose-lab`, `/motion-studio`, `/scenes`, `/recordings`, `/settings`, `/diagnostics`.
- Locale: `pt-BR | en`, persisted by Transloco selection for the running application.
- Theme: `dark | light`, dark fallback; persisted in browser localStorage when available.
- Optional timeline state is local to the shell and hidden by default.
- Unavailable feature route data contains a localized title/description and target phase identifier.

## Error cases
- Translation file failure falls back to Transloco fallback language and must not crash route rendering.
- localStorage unavailable/blocked falls back to dark theme without blocking shell startup.
- Unknown routes redirect to dashboard.
- Narrow viewports retain scroll-free shell layout by collapsing navigation/inspector affordances rather than forcing page overflow.

## Acceptance
`npm ci`, lint, typecheck, unit, E2E, builds and governance pass. Locale and theme switch, sidebar and timeline work from keyboard, unavailable routes are explicit, and horizontal overflow is absent at the two target resolutions.

## Non-goals
No Three.js renderer, avatar, backend, camera, tracking, real timeline data, real performance metrics, or feature functionality from AF-02 onward.

## Dependencies
AF-00 gates passed; Angular 22, Transloco, PrimeIcons, and browser test stack are installed.

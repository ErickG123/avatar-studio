# AF-10 implementation report

**Status: PASS COM RESSALVAS** — explicit local camera permission flow, device enumeration/settings, mirrored preview, frame callbacks, failure states, stop/teardown and synthetic-media browser verification are implemented. Physical hardware validation remains pending.

## Baseline

- AF-00 through AF-09 software gates passed. No existing camera permission or audio capture path existed.
- No dependency added. Playwright now launches Chromium with synthetic video and automatic fake permission flags; the E2E test grants camera permission only to its isolated browser context.

## Implemented

- `CameraCaptureService` calls `getUserMedia({audio:false, video})` only from the start-button handler. Device enumeration is separately user initiated.
- Camera IDs, ideal width/height and requested FPS can be selected. Preview mirroring is CSS-only; video source pixels remain unmodified for future inference.
- Service reports idle/requesting/active/denied/unavailable/error. `requestVideoFrameCallback` is preferred, RAF fallback is available, and timestamps must increase monotonically.
- Track `ended`, document visibility, repeated start/stop and Angular component teardown cancel callbacks, clear `srcObject` and stop stream tracks. Video is never recorded or stored.
- Camera page includes PT-BR/EN controls, browser/Windows permission guidance and a local-only privacy notice. Screenshot: [AF-10-camera-stopped.png](screenshots/AF-10-camera-stopped.png).
- E2E synthetic camera verified no pre-click activation, active preview/frame data and two start/stop cycles.

## Files

- `src/app/core/camera/camera.model.ts`, `camera-capture.service.ts`.
- `src/app/features/camera/camera-page.component.{ts,html,scss}`, route, navigation and translations.
- `playwright.config.ts`, E2E, SPEC-AF-10, architecture, traceability, pending work and this report.

## Commands and results

| Command | Result |
|---|---|
| `npm run format:check` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS — 8 files, 24 tests |
| `npm run build` | PASS |
| `npm run build:pages` | PASS |
| `npx playwright test -g "camera requires explicit action" --workers=1` | PASS — synthetic video, frame delivery, two start/stop cycles |
| `npm run test:e2e` | PASS — 13 browser tests, including synthetic camera start/stop |
| `npm run check:governance` | PASS — 19 checks |
| `npm audit --audit-level=moderate` | PASS — zero vulnerabilities |

## Limitations and manual checks

- Physical webcam hardware is not exercised by automated tests. Start from `/camera`, confirm browser prompt only appears after click, permit one camera, switch device, stop/restart and confirm activity light goes out after Stop/navigation.
- Test denial in Chrome site controls and verify the localized explanation. On Windows, verify both OS privacy access and browser site permissions.
- Browser constraints are requested ideals; the browser/driver may negotiate another resolution or frame rate.
- No camera frames are saved; tracking/inference phases must continue to keep processing local.

## Next phase

AF-11 may proceed to local hand inference using the provisioned vision assets. Preserve explicit camera start/stop ownership and keep the preview transform separate from inference coordinates.

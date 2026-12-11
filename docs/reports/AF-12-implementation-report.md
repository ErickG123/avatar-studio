# AF-12 implementation report

**Status: PASS COM RESSALVAS** — local landmarks now drive bounded canonical finger and wrist rotations, a loss/reacquisition state, and a procedural Three.js hand preview. Human webcam pose accuracy and full-mascot deformation remain follow-up.

## Delivered

- Added `HandRetargetingSession` and typed output for anatomical side, tracking state, 15 finger joints and canonical bone quaternions.
- Built a right-handed palm basis from wrist/MCP vectors and reject degenerate or non-finite data. Finger angles use world-landmark shape only; landmark origin is never copied to avatar position.
- Applied neutral curl and wrist calibration, canonical rest quaternions/local flexion-abduction axes, parent-rest inverse for wrist-local rotation, per-finger/wrist sensitivity, dt-based slerp/exponential smoothing, a short hold and smooth neutral reacquisition.
- Added an accessible 3D procedural hand preview component with explicit geometry/material/renderer cleanup. Manual poses drive the same preview without requesting camera access.
- Put camera overlay and the retarget preview side by side; added calibration and sensitivity controls in PT-BR/EN.

## Verification

| Command | Result |
| --- | --- |
| `npm run format` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS — 10 files, 33 tests |
| `npx playwright test -g 'hand lab exposes\|hand retargeting controls'` | PASS — 2 browser tests; preview canvas, manual pose and sensitivity control verified |
| `npx playwright test -g 'hand tracking starts on request'` | PASS — local model, synthetic camera, frame metrics and stop lifecycle verified |

The browser screenshot is [AF-12-hand-retargeting.png](screenshots/AF-12-hand-retargeting.png). It demonstrates the 3D manual hand pose preview and side-by-side workspace; it does not claim physical capture validation.

## Limitations and manual checklist

The preview is a hand rig, not the whole procedural mascot or imported VRM. No authorized hand image/video fixture is available. Verify both hands, open/fist/pinch/point/V sign, wrist rotation, mirrored input, calibration reset, crossed hands, lost/reacquiring behavior, and anatomy against a physical camera. Inspect finger spread axis signs for each handedness and check clipping/collisions on the eventual full mascot.

## Next phase

AF-13 may add local face tracking. Preserve explicit camera permission, local processing and isolated worker/resource ownership.

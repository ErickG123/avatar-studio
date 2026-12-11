# AF-14 implementation report

**Status: PASS COM RESSALVAS** — local PoseLandmarker inference and visible upper-body pose overlay are integrated. The pure two-segment IK solver is tested for both reachable and clamped targets. The current mascot geometry is not a production skinned rig, so IK results are exposed in Pose Lab rather than deforming mascot limbs. Hand/Pose fusion, leg retargeting, and real-camera accuracy remain open.

## Delivered

- Added `body-pose.model.ts` and `body-pose.ts` with typed 33-landmark frame validation, normalized camera-to-avatar conversion, mirrored side convention, visibility/presence thresholds, and analytic two-bone IK with a pole vector and reach clamp.
- Added deterministic tests for segment length preservation, unreachable targets, left/right camera convention, invisible limbs, and malformed frames.
- Added a local CPU PoseLandmarker module worker using the existing pinned WASM/runtime and local `pose_landmarker_lite.task`; it processes VIDEO frames and disposes the bitmap/result.
- Replaced the AF-14 placeholder with a bilingual Pose Lab. It requires explicit camera start, shows detected landmark overlay and arm-region/IK state, defaults to seated upper body, labels full-body experimental, and reports local-only handling.
- Added Playwright coverage for opt-in model initialization and camera stop, with screenshot [AF-14-pose-tracking.png](screenshots/AF-14-pose-tracking.png).

## Verification

| Command | Result |
| --- | --- |
| `npm run format` | PASS |
| `npm run format:check` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS — 12 files, 41 tests |
| `npm run build` | PASS |
| `npm run build:pages` | PASS |
| `npm run test:e2e` | PASS — 17 browser tests, including local PoseLandmarker initialization and camera teardown |
| `npm run check:governance` | PASS — 19 documents/workflows and architecture/privacy/dependency rules |
| `npm run assets:verify` | PASS — 3 pinned models and 4 WASM files |
| `npm run test:assets` | PASS — 2 provisioning integrity/repair tests |
| `npm audit --audit-level=moderate` | PASS — 0 vulnerabilities |

## Limitations and manual checklist

Synthetic Playwright camera starts the model but contains no human pose; the overlay correctly shows no tracked regions. Validate left/right conventions and shoulder/elbow alignment using a real camera, varied aspect ratios, seated and cropped poses, occlusion, and loss/reacquisition. Pose Lab draws the provider's actual visible upper-limb landmarks and reports IK outputs; it does not deform the procedural mascot. Full-body selection is explicitly experimental and currently retains upper-arm calculations only. Hand landmarks are not fused with Pose wrist/arm data yet, avoiding duplicate joint writes at the cost of the requested combined mode.

## Next phase

AF-15 is integrated motion capture and retargeting. Preserve explicit camera control and local processing. Complete mascot skinning and Pose/Hand joint ownership before claiming combined arm/hand deformation.

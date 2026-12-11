# AF-AUX-05 — Motion & Rig Regression Report

- **Canonical Rig**: All `Bone | *` identifiers (`clavicle*`, `upperArm*`, `lowerArm*`, `hand*`, finger proximal/intermediate/distal, `thigh*`, `shin*`, `foot*`, `toe*`) preserved.
- **Unit Tests**: `canonical-rig.spec.ts` (5/5), `hand-rigging.spec.ts` (3/3), `hand-retargeting.spec.ts` (6/6), `face-retargeting.spec.ts` (5/5), `facial-expressions.spec.ts` (4/4), `body-pose.spec.ts` (3/3), `zeca-preset.spec.ts` (2/2) all passed.
- **E2E Rig & Tracking**: `rig-lab`, `hand-lab`, `face-lab`, `pose-lab`, `motion-studio`, `gestures-lab`, and `zeca-inspection` all passed in Playwright.

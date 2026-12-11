# AF-AUX-05 — Visual Validation Report

## Iterative Visual Cycles
1. **Iteration 1**: Captured `AF-AUX-05-face-closeup.png`, `AF-AUX-05-hair-closeup.png`, `AF-AUX-05-head-three-quarter.png`, `AF-AUX-05-full-body-front.png`, `AF-AUX-05-pose-crossed-arms.png`, `AF-AUX-05-hands-closeup.png`. Identified hidden eyebrows, slight sclera clipping, floating nostril curves, scalp-brow poke-through, and off-center upper-arm rings.
2. **Iteration 2**: Adjusted brow Z offset, brought eye groups forward (`surfaceZ + 0.014`), recessed scalp cap (`z = -0.036`), centered upper-arm metallic rings, widened swept hair locks, and increased `hairRoughness` to `0.72`.

## Evaluation Matrix (AF-AUX-05 vs References)
- **Head & Eyes**: Significant improvement over AF-AUX-04; blue radial irises, curved lids, and thick arched brows are clearly visible with zero `depthTest` hacks.
- **Chest & Collar**: Contoured blue V-plate + white ceramic collar rim + metallic neckpiece closely match Reference 02's color blocking.
- **Remaining Limitations (Addressed in AF-AUX-06)**: Limbs and torso still use capsule-like ellipsoids, shoulder caps are spherical, pelvic region reads as a belt + white sphere, and hair locks remain somewhat parallel.

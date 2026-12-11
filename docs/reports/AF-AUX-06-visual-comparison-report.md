# AF-AUX-06 — Visual Comparison Report

## Iterative Visual Cycles
1. **AF-AUX-06 Pass 1**: Captured `AF-AUX-06-full-body-front.png`, `AF-AUX-06-full-body-three-quarter.png`, `AF-AUX-06-torso-closeup.png`, `AF-AUX-06-hands-closeup.png`, `AF-AUX-06-face-closeup.png`, `AF-AUX-06-hair-closeup.png`, `AF-AUX-06-pose-crossed-arms.png`, and `AF-AUX-06-pose-arms-up.png`. Identified slight collar rim elevation, exposed inner shoulder joint sphere, and a thin front-pelvis lower lip.
2. **AF-AUX-06 Pass 2**: Seated the white collar rim flush on the upper chest (`hipY + 0.528 * tScale`), tucked the internal shoulder joint inside the deltoid cap (`z = -0.008`, scaled `0.048`), and refined the front pelvic inlay arc (`0.32π..0.68π`) to eliminate the lower lip.

## Comparison Summary (AF-AUX-04 -> AF-AUX-05 -> AF-AUX-06 vs References)
- **Silhouette & Proportions**: Elongated legs (+11%) and tapered lofted limbs eliminate the squat capsule-toy silhouette.
- **Chest & Collar**: Broad contoured blue metallic chest armor + flush white collar rim + `RoomEnvironment` PBR reflections closely match Reference 02.
- **Pelvis & Hips**: Predominantly blue metallic hip shell with white front panel replaces the standalone belt + white sphere.
- **Shoulders & Hands**: Deltoid-hugging lofts and proportional gloved hands with rounded fingertips preserve full finger articulation.
- **Remaining Limitations**: Neck-to-jaw transition uses a separate neck ellipsoid (`Head module`) to preserve independent head rotation; hair locks remain individually modeled strands rather than a single sculpted mesh.

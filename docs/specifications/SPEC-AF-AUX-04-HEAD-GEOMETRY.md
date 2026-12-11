# SPEC-AF-AUX-04 — Procedural head geometry correction and advanced hair sculpting

## Audit before changes

The previous stable capture set is `docs/reports/screenshots/AF-05-mascot-*.png`. At this audit, the new local branch had a custom varying-width tube surface for each swept lock, six to fourteen locks, an eye group positioned at z=0.123, a continuous parametric cranium and a dedicated head-view camera API under construction. The key failure risk is that centerline rise dominates the short lateral sweep, making the locks appear vertical from the front; the shared eye group can also turn too far at 3/4, allowing the brow/skin to cover its far side.

## Requirements

- AUX04-01: Keep the old AF-05 stylized quiff/eye settings recoverable as a selectable recipe; do not remove the body or animation contracts.
- AUX04-02: Build hair locks with custom variable elliptical sections and smoothly interpolated 0.65/0.95/1.0/0.55/near-zero profile, capped root/tip, parallel-transported frames, stable normals and bounded overlap.
- AUX04-03: Layer the fitted scalp, side/back hair, top fill and 8–16 curved front locks in a shared up-and-lateral/backward flow; no vertical tubes or random spikes.
- AUX04-04: Validate geometry indices/normals deterministically and exercise multiple seeds.
- AUX04-05: Inspect eye occlusion, facing, depth and lids at front/side/3/4; correct facial surface placement rather than disabling depth.
- AUX04-06: Preserve integrated parametric face, face tracking map, jaw/eye/head rig identifiers and all existing expression channels.
- AUX04-07: Head Inspection isolates/hides face components, uses neutral/studio viewing, and captures tight real browser views in four perspectives.
- AUX04-08: Iterate using actual screenshots and report the inspected evidence. If the visual tooling is unavailable, mark visual validation incomplete.

## Non-goals

Do not modify body/limb design or rebuild the full avatar. Do not add external art, Python, Blender, image-based face features, or a mandatory third-party generator. The private mascot reference stays local.

## Acceptance

No lock has constant cross-section; root, body and tapered tip are closed without invalid indices; normals are finite and consistently oriented; the swept quiff reads as a single groomed hairstyle in front/side/back/3/4 views; the far eye remains visibly integrated in 3/4; facial controls and canonical rig tests pass; evidence contains actual close-up renderings and an explicit comparison/limitation report.

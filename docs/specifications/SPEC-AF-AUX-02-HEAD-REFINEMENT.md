# SPEC-AF-AUX-02 — Procedural head, hair and facial refinement

## Baseline audit

- `procedural-mascot.ts` composes the named `Head module`; `mascot-head.ts` positions it at y=1.48 and builds the face and hair.
- The cranium was a deformed `SphereGeometry`; eyes, orbital pads, nose, jaw, ears and mouth lines were independent ellipsoids or tubes in `mascot-face.ts`.
- The hair used two ellipsoids and one beveled extrusion. Facial pose controls scaled eye meshes, translated gaze, moved a jaw ellipsoid and rotated smile/brow curves; no oral cavity or eyelid closure geometry existed.
- The canonical rig has `neck`, `head`, `eyeLeft`, `eyeRight` and `jaw` bones. The renderer applies facial controls to the same named head group. Existing AF-05 local front/side/back/three-quarter captures are the baseline evidence.
- Visible intersections: the head met the top of the chest collar; upper eye geometry projected strongly from the cranium; the hair cap read as a solid mass. The renderer provides orbit control and supports local captures.

## Requirements and contracts

- AUX02-01: Preserve the canonical +Z front, named `Head module`, facial channel names, rig IDs, local-only reference handling and explicit GPU resource disposal.
- AUX02-02: Build an interpolated cross-section face surface with configurable head width, height, depth, forehead, jaw, chin, cheek, cheekbone, socket and face depth. Verify finite positions and normals.
- AUX02-03: Add an articulated visible neck and lift/scale the head moderately; retain the existing head pivot and clamp facial/eye motion.
- AUX02-04: Use inset eyes, layered blue iris/pupil/reflections and upper/lower lids; procedural iris variation must be deterministic.
- AUX02-05: Shape bridge, tip and understated nostrils as integrated relief over the face surface.
- AUX02-06: Define oral cavity, lips, teeth and tongue; support asymmetric smile, jaw/mouth opening, pucker/funnel/stretch and AA/IH/OU/EE/OH channels through bounded transforms.
- AUX02-07: Use volumetric brows and shaped ears with independent expression transforms.
- AUX02-08: Build a fitted cap and deterministic swept variable-width hair locks with configurable seed, density and sweep.
- AUX02-09: Provide a Head Lab for orbit/zoom, standard views, wireframe/normals/joints, body visibility, facial controls, parameter reset and JSON settings import/export.
- AUX02-10: Map generic face tracking samples through the existing retargeting boundary. Do not import MediaPipe into pure geometry or pose logic.
- AUX02-11: Keep pure generation under `src/app/engines`, UI under `src/app/features`, and contracts in `*.model.ts`.
- AUX02-12: Capture real browser evidence and record actual gates; disclose features that remain approximations.

## Error cases and non-goals

Reject non-finite, non-positive or out-of-range head parameters. Imported settings must be JSON objects and are validated before replacing live state. Do not load the private reference at runtime, use static head assets, alter torso/limb design, or add mandatory external generation dependencies. Full skinned morph-target facial animation, production lip-sync, and direct MediaPipe dependency are out of scope; facial controls remain adapter-driven and compatible with the existing expression/retargeting contracts.

## Acceptance

Head geometry and hair are deterministic and finite; face/eye/mouth controls stay bounded; the head remains under the canonical rig group; Head Lab controls regenerate the head without mutating the torso/limbs; browser screenshots cover standard head views and representative expressions. Build, lint, typecheck, unit, E2E, governance and asset gates are recorded with actual results.

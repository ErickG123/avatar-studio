# SPEC-AF-14 — Body pose and inverse kinematics

## Requirements

- **AF14-01** Load the pinned local PoseLandmarker lite model in an isolated CPU module worker; camera starts only on user action.
- **AF14-02** Validate 33 normalized landmarks, finite coordinates, bounded visibility/presence and frame dimensions before retargeting.
- **AF14-03** Provide analytic two-segment IK with explicit lengths, pole vector, side convention, clamped reach, and stable unreachable-target behavior.
- **AF14-04** Use torso-relative calibrated pose and smoothing. Default to seated upper-body tracking; full-body is experimental and reports partial visibility.
- **AF14-05** Keep region state and overlay based on actual inference results; ease missing regions toward neutral. Coordinate Pose arms with existing hand tracker ownership so arm/wrist rotations are not applied twice.
- **AF14-06** Preserve local-only processing, explicit start/stop, local assets, bilingual UI, unit/E2E tests, phase report, architecture and traceability.

## Non-goals and limits

No absolute world position, floor truth, identity guarantee, network processing, or claim of tracking off-camera joints. Pose-only hand results do not replace finger tracking. Full-body tracking is experimental.

## Acceptance

Visible shoulders/elbows follow an inferred pose; unreachable IK targets remain bounded; mirrored left/right limbs remain anatomically consistent; invisible regions fade to neutral; the UI marks full-body mode experimental. Synthetic inputs verify math and lifecycle, while live camera validation remains explicit.

# SPEC-AF-16 — Gesture recognition and safe bindings

## Requirements

- **AF16-01** Recognize pinch, fist, open palm, V sign, index point, wave and a simple pose sequence using distances/angles normalized to palm size.
- **AF16-02** Emit begin/update/end events with confidence, dwell, hysteresis, cooldown and loss cancellation; prevent repeated begin events while a gesture remains held.
- **AF16-03** Provide positive/negative deterministic fixtures, configurable sensitivity, history and camera-free replay/testing mode.
- **AF16-04** Provide user-editable application-only action bindings for expressions, camera view, background, effects, poses and recording. Recording actions require confirmation.
- **AF16-05** Persist bindings locally with schema/range validation and allow disabling; never run OS commands, shell commands or external services.
- **AF16-06** Add localized accessible Gestures Lab, automated engine/storage/UI tests, reports, architecture and traceability.

## Error cases and boundaries

Invalid/degenerate landmarks and low-confidence tracking produce no active gesture; loss ends the active gesture. Cooldown applies after end. Storage corruption falls back to safe built-in bindings. Bindings may invoke only a finite application-action allow-list; recording requires confirmation in a later recording UI.

## Acceptance

Fixtures distinguish positive gestures from non-gesture poses, sustained input emits no repeated begin, lost tracking cancels, bindings persist/disable safely, and replay requires no camera. Real false-positive rate requires physical webcam session data and is recorded as manual follow-up.

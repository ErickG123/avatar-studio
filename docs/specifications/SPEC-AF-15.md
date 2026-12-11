# SPEC-AF-15 — Integrated motion session and scheduler

## Requirements

- **AF15-01** Provide a single motion session lifecycle (`idle`, `starting`, `running`, `paused`, `stopping`, `error`) with cancellation and idempotent cleanup.
- **AF15-02** Schedule hand, face, and pose work by profile, prioritize hands when work must be skipped, and keep rendering independent from inference cadence.
- **AF15-03** Synchronize tracker observations to camera/render timestamps. Reject out-of-order samples and omit stale results after a bounded validity window.
- **AF15-04** Produce `MotionFrame` snapshots and calculate real camera/render/tracking rates, inference p50/p95, dropped frames, and estimated result age at render. Never label age as sensor-to-photon latency.
- **AF15-05** Support deterministic replay fixtures without camera permission and profile/avatar-specific calibration reset.
- **AF15-06** Provide a bilingual Motion Studio with profile selection, start/pause/stop, replay, status and measured metrics; ensure one owned session is disposed on route exit.
- **AF15-07** Preserve local-only camera processing, one-frame backpressure, graceful unavailable tracker reporting, automated tests, report, architecture and traceability.

## Contracts and error cases

Profiles: `hands`, `face`, `upper-body`, `complete`; complete schedules all available trackers with hand priority. A tracker result older than the maximum age or not newer than its last accepted timestamp is discarded. Missing/stale channels are omitted from each immutable MotionFrame. Initialization failure transitions to error and releases initialized resources.

## Non-goals and acceptance

No claim of physical sensor-to-photon timing, server processing, or cross-route worker reuse without an application-owned singleton. Unit tests cover ordering, freshness, profile task priorities, lifecycle and metrics. Replay E2E needs no camera grant. Live tracker composition is only accepted for providers connected to the scheduler; pending adapters must be explicit in the UI/report.

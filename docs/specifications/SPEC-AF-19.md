# SPEC-AF-19 — Local motion recording and timeline

## Requirements

- AF19-01: Define schema-v1 `MotionRecording` with relative timestamps, rig ID, per-bone normalized quaternions, facial expression weights, events, sample interval and minimal calibration metadata.
- AF19-02: Store pose samples only by default; do not capture camera frames or microphone audio. Use explicit local controls until shared live trackers are available.
- AF19-03: Enforce a 10 Hz sample setting, 5-minute duration limit, 50 MB file limit, available-quota check, chunked IndexedDB storage and interrupted-session recovery.
- AF19-04: Provide deterministic play/pause/seek, playback speeds, loop and quaternion SLERP with linear expression interpolation.
- AF19-05: Trim into a new recording without modifying the source; delete removes recording metadata and all its chunks.
- AF19-06: Validate imported JSON/schema/finite values and support local JSON import/export.
- AF19-07: Keep all recording data local and provide PT-BR/English controls.

## Contracts and error cases

Frames begin at relative time zero and subsequent timestamps strictly increase. Quaternions must be finite and normalized within tolerance; expression weights are finite in [0,1]; sample interval is 1–1000 ms. Over-duration/oversize/corrupt data is rejected. IndexedDB/quota failures are surfaced. A recording document left in `recording` status is recoverable from its committed chunks.

## Acceptance

Recorded pose controls round-trip through chunked persistence, seek gives deterministic interpolated pose, trimmed copy leaves source intact, deletion removes its metadata/chunks, invalid data is rejected, and playback uses no webcam.

## Non-goals

Camera-frame recording, audio recording, cloud synchronization, production skinned-avatar retargeting, multi-track editing, and shared live AF-15 tracker adapters.

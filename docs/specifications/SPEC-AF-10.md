# SPEC-AF-10 — Explicit local camera capture

## Requirements

1. **AF10-01 Explicit permission:** call `getUserMedia` only after a user clicks Start. Camera enumeration is also explicit; never request audio/microphone.
2. **AF10-02 Device/settings:** enumerate video inputs and accept optional device ID, requested resolution and frame rate.
3. **AF10-03 Observable lifecycle:** expose idle/requesting/active/denied/unavailable/error states; support start, stop, track-ended, page visibility and teardown.
4. **AF10-04 Frame timing:** prefer `requestVideoFrameCallback` and fall back to RAF. Deliver monotonic frame timestamps and dimensions.
5. **AF10-05 Local preview:** support display-only horizontal mirroring; inferencing source remains the original unmirrored video element.
6. **AF10-06 Privacy:** no microphone, video recording, server, persistence or external frame transfer.
7. **AF10-07 Verification:** Playwright uses a synthetic fake video device; repeated start/stop must release tracks and restore idle. Document physical device and permission instructions.

## Contracts and errors

`CameraCaptureService` owns one `MediaStream` and video element attachment. `start(video, settings)` transitions to requesting, then active or a classified failure state. It rejects insecure contexts, unsupported media APIs and invalid browser permissions through state plus a caller-visible error. `stop()` cancels frame callbacks, removes track listeners, stops every track and clears `srcObject`; `dispose()` additionally removes the visibility listener. Frame timestamps are accepted only when strictly increasing.

## Acceptance and limitations

- Camera page displays idle state without prompting. The Start button is the only path to `getUserMedia`.
- Fake-media E2E verifies idle-before-click, active preview, delivered frame data, repeated start/stop and accessible controls.
- Physical webcam, permission denial and device switching across real hardware remain manual checks. Browser frame-rate/resolution requests are ideals and actual negotiated values may differ.

## Non-goals

No microphone, recording, image persistence, inference, tracking, or user video upload.

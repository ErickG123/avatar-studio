# SPEC-AF-11 — Local hand tracking

## Status

Implemented locally; **PASS COM RESSALVAS**. AF-12 may begin after synthetic-camera E2E proved local worker initialization, inference and teardown. Real hand samples remain manual follow-up.

## Requirements and contracts

| ID | Requirement | Verification |
| --- | --- | --- |
| AF11-01 | Use the locally provisioned MediaPipe HandLandmarker in VIDEO mode, at most two hands, with adjustable detection, presence and tracking thresholds. | Worker construction; local fake-camera E2E initializes successfully. |
| AF11-02 | Run inference in a dedicated worker; send one transferable ImageBitmap at a time and drop frames while one request is in flight. Close the bitmap in `finally`. | Source review and successful browser inference/stop E2E. |
| AF11-03 | Keep image data local. Emit timestamp, dimensions, inference duration, normalized and world landmarks, API handedness score and temporal track ID. Never synthesize per-landmark confidence. | Domain validation tests. |
| AF11-04 | Validate zero to two hands and exactly 21 points per hand; keep normalized points within the image bounds and world points finite. | Synthetic engine tests. |
| AF11-05 | Draw the 21 points and connections over the preview and mirror video and overlay together. | UI implemented; alignment with detected hands and varied aspect ratios remains pending. |
| AF11-06 | Preserve hand identity by nearest-wrist temporal association and reset identity on stop. | Synthetic association test. |
| AF11-07 | Stop camera tracks and terminate inference on stop and component teardown. | Browser E2E returns to idle and hides video after Stop. |

## Error behavior

Missing or malformed worker responses, worker initialization errors, camera denial, and frame creation failures stop the camera/inference path and show a localized error. Assets must resolve same-origin from the application base URL.

## Acceptance and limits

Synthetic tests cover 0/1/2 hand payloads, 21 landmarks, malformed payload rejection, and temporal association. Browser E2E starts the local model and returns measured frames with synthetic camera input. The current fake webcam has no authorized hand fixture, so live one/two-hand overlay is unverified. Physical webcam, crossed hands, identity-loss behavior, GPU execution, and subdirectory deployment remain follow-up items.

## Non-goals

No image upload, recording, cloud inference, face/body tracking, avatar retargeting, per-landmark confidence, or runtime download from a third-party CDN.

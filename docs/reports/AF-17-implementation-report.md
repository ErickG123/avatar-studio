# AF-17 implementation report

**Status: PASS COM RESSALVAS** — local microphone capture, RMS/gate/envelope analysis, explicit stop cleanup and approximate mouth response are implemented. Physical microphone and face/voice priority validation remains manual.

## Delivered

- `src/app/engines/audio/audio-analysis.*`: pure RMS, gate, bounded attack/release response and frequency-based approximate mouth-shape heuristic.
- `src/app/features/audio-lab/`: explicit permission, device selection after permission, mute response, sensitivity, local meter/mouth response, and teardown of tracks and AudioContext. No playback node is created.
- Localized `/audio-lab`, AF-17 spec, synthetic test coverage and [browser screenshot](screenshots/AF-17-audio-lab.png).

## Verification

| Command | Result |
| --- | --- |
| Baseline `npm test` | PASS — 14 files, 56 tests |
| `npm run format` / `npm run format:check` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS — 15 files, 59 tests |
| `npm run build` / `npm run build:pages` | PASS |
| `npm run test:e2e` | PASS — 20 tests |
| `npm run check:governance` | PASS — 19 documents/workflows |
| `npm run assets:verify` | PASS — 3 models and 4 WASM files |
| `npm run test:assets` | PASS — 2 tests |
| `npm audit --audit-level=moderate` | PASS — 0 vulnerabilities |

## Limitations and manual checks

The mouth response is a 2D local lab preview, not yet applied to the Three.js character's jaw/morph targets. Frequency buckets are rough visual heuristics and do not identify phonemes. The face/audio arbitration policy is not connected; the lab currently operates independently. Validate physical permission/denial, device switching, mute, silence closure, resource release, face-plus-audio priority and mascot jaw animation.

## Next phase

AF-18 is scene studio. Do not advance until essential AF-17 automated gates pass.

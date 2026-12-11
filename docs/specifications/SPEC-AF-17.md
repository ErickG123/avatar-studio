# SPEC-AF-17 — Microphone and approximate lip sync

## Requirements

- AF17-01: Capture audio only after an explicit user action, using a local microphone and no upload or speaker output.
- AF17-02: Compute RMS, configurable gate, bounded envelope, attack/release and sensitivity in a pure engine.
- AF17-03: Drive a visible jaw/mouth response from amplitude; silence closes it and mute disables the response without stopping capture.
- AF17-04: Expose approximate frequency-based mouth shapes, clearly distinguished from phoneme recognition.
- AF17-05: Stop releases media tracks, animation frame and AudioContext; permission/device failures appear as an error state.
- AF17-06: Add PT-BR/English UI and synthetic unit coverage.

## Contracts

`analyzeAudioSamples(samples, previousLevel, options, spectralCentroidHz?)` returns RMS, bounded level and jaw value, approximate mouth shape and gate state. Empty input returns a closed neutral frame. Audio permissions and Web Audio objects remain owned by the feature.

## Errors and acceptance

Permission denial or unavailable input sets an error and disposes partially created resources. Empty/invalid samples resolve to neutral. Synthetic voiced signal opens the jaw; silence closes it; explicit stop releases the microphone; no audio is routed to speakers.

## Non-goals

Speech-to-text, TTS, phoneme recognition, remote/local extra AI, audio recording, speaker monitoring, and production viseme/morph-target mapping.

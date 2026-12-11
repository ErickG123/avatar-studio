# ADR-0006: Pin and provision vision assets locally

**Status:** Accepted for AF-02

MediaPipe WASM and model files are pinned by package version, immutable storage path, byte length, and SHA-256; scripts install them into an ignored same-origin public directory. This provides offline browser loading while avoiding model binaries in the repository. Hashes detect accidental corruption but are not signatures. The bundled model cards identify Apache-2.0; keep source attribution and notices available, and re-evaluate if public binary redistribution is proposed. Tracking data remains local and the procedural avatar generator does not depend on inference models.

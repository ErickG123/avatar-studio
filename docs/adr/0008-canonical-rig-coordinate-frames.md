# ADR-0008: Canonical rig and explicit coordinate adapters

**Status:** Accepted for AF-04

Procedural avatar domains use a right-handed, meter-based Y-up frame facing +Z. Each provider mapping declares source and target frames, handedness and missing canonical channels. Coordinate conversion uses an explicit translation/rotation/scale transform. External formats such as VRM keep their own conventions until an adapter converts them; they are never silently interpreted as canonical rig data. The Angular Rig Lab displays domain state and does not expose Three.js objects.

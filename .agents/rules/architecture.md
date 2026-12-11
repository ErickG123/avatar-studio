# Architecture rules

- Engines are framework-independent and may not import Angular or depend on features.
- Features may depend on engines. Do not reverse this dependency.
- Use Y-up, meters, canonical rig +Z front internally, and explicit coordinate adapters at boundaries.
- Browser permissions and optional external model provisioning must be explicit and user initiated.
- Resource owners must dispose GPU objects, workers, media tracks, object URLs, and event subscriptions.

# ADR-0004: Private local tracking

- Status: Accepted
- Decision: Camera, face, pose, and hand data are processed locally by default and never sent to a service implicitly.
- Context: These streams are sensitive personal data and browser inference is the intended architecture.
- Consequences: Permissions are explicit, telemetry is not enabled by default, and future export/sharing needs clear user intent.

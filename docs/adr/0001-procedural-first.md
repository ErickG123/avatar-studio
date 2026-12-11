# ADR-0001: Procedural-first mascot generation

- Status: Accepted
- Decision: Build the core mascot with TypeScript and Three.js procedural geometry and code-driven articulation.
- Context: The supplied image is a private, incomplete visual reference and not a 3D model. Generator services or generative AI cannot be a required pipeline dependency.
- Consequences: Geometry and rig contracts remain inspectable and testable in source; fidelity to hidden details requires explicit design choices. Do not publish derivatives without authorization.

# ADR-0005: Avatar interchange formats

- Status: Accepted
- Decision: Use an internal canonical avatar/rig contract; support GLB interchange first and treat VRM support as a separately validated format adapter.
- Context: GLB and VRM have different metadata and humanoid conventions; exporting GLB is not equivalent to producing a conformant VRM.
- Consequences: Format adapters must preserve canonical identity and report unsupported features rather than claim lossy conversion is complete.

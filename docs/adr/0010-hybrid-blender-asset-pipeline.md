# ADR-0010: Hybrid Character Asset Pipeline (Portable Blender + CC0 Base Mesh -> GLB)

- **Status**: Accepted
- **Context**: Pure Three.js primitive/loft modeling (AF-AUX-04..08) could not achieve animated-film facial topology, cohesive sculpted hair, and tailored armor without disproportionate geometric complexity in runtime TypeScript.
- **Decision**: Adopt a hybrid offline-to-runtime pipeline:
  1. Use official portable Blender (`4.2.3 LTS`) in background mode (`--background --factory-startup --python ...`) orchestrated by Node.js scripts under `tools/avatar-pipeline/`.
  2. Use CC0 **Blender Studio Human Base Meshes** (`v1.4.1`, `Stylized Male`) as the anatomical starting topology.
  3. Export a self-contained binary `public/assets/avatars/zeca/v3/zeca-v3.glb` with full `Bone | *` armature, normalized skin weights, PBR materials, and facial shape keys (`morphTargets`).
  4. Keep the Angular + Three.js runtime 100% browser-local and independent of Blender/Python, loading `zeca-v3.glb` via `GLTFLoader` and driving it through the existing `MotionFusionEngine`.
- **Consequences**: Dramatically higher visual & topological fidelity while preserving all governance rules, offline execution, and Motion Capture compatibility.

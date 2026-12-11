# AF-AUX-08 — Technology Research & Decision Matrix

## 1. Evaluated Libraries & Techniques (Three.js `0.187.0` / TypeScript `6.0.2`)

- **Three.js Native (`BufferGeometry`, `SkinnedMesh`, `Skeleton`, `Bone`, `MorphTargets`, `GLTFExporter`, `GLTFLoader`, `MeshPhysicalMaterial`)**: Zero extra bundle overhead, full control over vertex attributes (`position`, `normal`, `uv`, `skinIndex`, `skinWeight`), native `.glb` export/import.
- **Attribute-Preserving Loop Subdivision (Pure TypeScript `v2/subdivision.ts`)**: Chosen over external `three-subdivide` to guarantee 100% deterministic control, TypeScript strictness, zero external dependency/license risk, and exact preservation of `uv`, `skinIndex`, `skinWeight`, and `morphAttributes.position`.
- **Signed Distance Functions / Marching Cubes**: Evaluated in POC-03; produces dense, non-animated triangle soups unsuitable for facial morph targets and clean skeletal skinning, so rejected for the primary body/face mesh.
- **External Base Meshes / Headless Blender**: Rejected as mandatory dependencies to keep the studio 100% local, procedural, and self-contained in the browser.

## 2. Decision Matrix

| Criterion | Approach A: Pure Procedural V2 (Loft + Subdivision + SkinnedMesh) | Approach B: Hybrid External Base Mesh | Approach C: Offline Blender Pipeline |
| --- | --- | --- | --- |
| **Visual Fidelity** | High (smooth subdivided anatomy + conformed armor) | High | High |
| **Topology & Morphs** | Clean, deterministic, vertex-locked | Depends on third-party mesh | Good |
| **Licensing & Offline** | 100% MIT / repo-owned, zero external assets | Requires third-party mesh audit | Requires Blender installed |
| **MediaPipe Integration** | Direct `Skeleton` + `Bone \| *` + morph binding | Requires bone remapping | Requires bone remapping |
| **Parametric Customization** | Full real-time slider regeneration | Limited | Offline-only |

**Selected Strategy**: **Approach A (Advanced Procedural Modeling Engine V2)** with continuous `SkinnedMesh` anatomy, pure TypeScript Loop subdivision, surface-conformed armor, sculpted hair mass, and full `GLTFExporter` compatibility.

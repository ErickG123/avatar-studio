import { describe, expect, it } from 'vitest';
import { Mesh, SkinnedMesh } from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { applyFusedMotionToMascot, inspectMascotBone } from '../avatar-animation-controller';
import { createProceduralMascot, disposeProceduralMascot } from '../procedural-mascot';
import { ZECA_MASCOT_PRESET } from '../presets/zeca/zeca-avatar.preset';
import { applyValidationPose } from '../validation-poses';
import { subdivideLoop } from './subdivision';
import { createLoftedBodyGeometry } from '../mascot/anatomical-loft-generator';

describe('Modeling Engine V2 (continuous SkinnedMesh, subdivision, morphs, GLB)', () => {
  it('subdivides geometry while preserving finite vertices and normals', () => {
    const base = createLoftedBodyGeometry(
      [
        { y: 0, rx: 0.1, rz: 0.1 },
        { y: 0.3, rx: 0.14, rz: 0.12 },
        { y: 0.6, rx: 0.1, rz: 0.1 },
      ],
      12,
      6,
    );
    const smooth = subdivideLoop(base, 1);
    expect(smooth.getAttribute('position').count).toBeGreaterThan(base.getAttribute('position').count);
    expect(Array.from(smooth.getAttribute('position').array).every(Number.isFinite)).toBe(true);
    expect(Array.from(smooth.getAttribute('normal').array).every(Number.isFinite)).toBe(true);
    base.dispose();
    smooth.dispose();
  });

  it('builds deterministic V2 SkinnedMesh mascot with normalized skinWeights and morphTargets', () => {
    const a = createProceduralMascot(ZECA_MASCOT_PRESET);
    const b = createProceduralMascot(ZECA_MASCOT_PRESET);
    expect(a.userData['source']).toBe('procedural-v2');

    let skinnedCount = 0;
    let faceMorphCount = 0;
    const namesA: string[] = [];
    const namesB: string[] = [];

    a.traverse((node) => {
      if (node instanceof Mesh) {
        namesA.push(node.name);
        expect(Array.from(node.geometry.getAttribute('position').array).every(Number.isFinite)).toBe(true);
      }
      if (node instanceof SkinnedMesh) {
        skinnedCount += 1;
        const weights = node.geometry.getAttribute('skinWeight');
        expect(weights).toBeDefined();
        for (let i = 0; i < Math.min(weights.count, 100); i += 1) {
          const sum = weights.getX(i) + weights.getY(i) + weights.getZ(i) + weights.getW(i);
          expect(sum).toBeCloseTo(1, 3);
        }
      }
      if (node instanceof Mesh && node.name.startsWith('Face | parametric')) {
        faceMorphCount = Object.keys(node.morphTargetDictionary ?? {}).length;
      }
    });
    b.traverse((node) => {
      if (node instanceof Mesh) namesB.push(node.name);
    });

    expect(namesA).toEqual(namesB);
    expect(skinnedCount).toBeGreaterThanOrEqual(7);
    expect(faceMorphCount).toBeGreaterThanOrEqual(2);

    applyValidationPose(a, 'crossedArms');
    const snap = inspectMascotBone(a, 'upperArmRight');
    expect(snap).toBeDefined();
    expect(Math.abs(snap!.quaternion.w)).toBeLessThan(0.99);

    const diag = applyFusedMotionToMascot(a, {
      timestamp: 100,
      status: { face: 'tracking', leftHand: 'searching', rightHand: 'tracking', pose: 'tracking' },
      updatedBonesCount: 1,
      boneRotations: { upperArmRight: { x: 0, y: 0, z: 0.5, w: 0.866 } },
      facialWeights: { smile: 0.6 },
      lookAt: { yawRadians: 0, pitchRadians: 0 },
      headRotation: { x: 0, y: 0, z: 0, w: 1 },
      allowIdleForHead: false,
      allowIdleForArms: false,
    });
    expect(diag.invalidRotations).toBe(0);
    expect(diag.updatedBones).toBe(1);

    disposeProceduralMascot(a);
    disposeProceduralMascot(b);
  });

  it('exports V2 SkinnedMesh mascot to binary GLB via GLTFExporter', async () => {
    const mascot = createProceduralMascot(ZECA_MASCOT_PRESET);
    const exporter = new GLTFExporter();
    const glb = await new Promise<ArrayBuffer>((resolve, reject) => {
      exporter.parse(
        mascot,
        (result) => {
          if (result instanceof ArrayBuffer) resolve(result);
          else reject(new Error('Expected binary GLB ArrayBuffer'));
        },
        (err) => reject(err),
        { binary: true },
      );
    });
    expect(glb.byteLength).toBeGreaterThan(50_000);
    disposeProceduralMascot(mascot);
  });
});

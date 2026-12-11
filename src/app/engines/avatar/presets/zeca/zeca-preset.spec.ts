import { describe, expect, it } from 'vitest';
import { Mesh } from 'three';
import { validateRecipe } from '../../avatar-recipes';
import { createProceduralMascot, disposeProceduralMascot } from '../../procedural-mascot';
import { applyValidationPose } from '../../validation-poses';
import type { ValidationPoseId } from '../../validation-poses.model';
import {
  createZecaAvatarRecipe,
  ZECA_MASCOT_PRESET,
  ZECA_V1_MASCOT_PRESET,
} from './zeca-avatar.preset';

describe('Zeca exclusive preset and validation poses', () => {
  it('validates the Zeca avatar recipe and generates deterministic finite loft geometry', () => {
    const recipe = createZecaAvatarRecipe();
    expect(validateRecipe(recipe).valid).toBe(true);

    const a = createProceduralMascot(ZECA_MASCOT_PRESET);
    const b = createProceduralMascot(ZECA_MASCOT_PRESET);
    const v1 = createProceduralMascot(ZECA_V1_MASCOT_PRESET);
    const meshNamesA: string[] = [];
    const meshNamesB: string[] = [];

    a.traverse((node) => {
      if (node instanceof Mesh) {
        meshNamesA.push(node.name);
        const pos = node.geometry.getAttribute('position');
        expect(Array.from(pos.array).every(Number.isFinite)).toBe(true);
      }
    });
    b.traverse((node) => {
      if (node instanceof Mesh) meshNamesB.push(node.name);
    });

    expect(meshNamesA).toEqual(meshNamesB);
    expect(meshNamesA).toContain('Torso | anatomical white shell');
    expect(meshNamesA).toContain('Torso | pelvic metallic shell');
    expect(meshNamesA).toContain('Torso | sculpted cobalt chest plate');
    expect(meshNamesA).toContain('Torso | metallic cervical collar');
    expect(v1.name).toBe('Corporate Tech Mascot v2');
    disposeProceduralMascot(a);
    disposeProceduralMascot(b);
    disposeProceduralMascot(v1);
  });

  it('applies all 12 validation poses through the canonical bone hierarchy', () => {
    const mascot = createProceduralMascot(ZECA_MASCOT_PRESET);
    const poses: ValidationPoseId[] = [
      'neutral',
      'aPose',
      'tPose',
      'crossedArms',
      'handNearChin',
      'wave',
      'pointing',
      'presentation',
      'smile',
      'armsUp',
      'closedFists',
      'openHands',
    ];
    for (const poseId of poses) {
      const def = applyValidationPose(mascot, poseId);
      expect(def.id).toBe(poseId);
      mascot.traverse((node) => {
        expect(Number.isFinite(node.rotation.x)).toBe(true);
        expect(Number.isFinite(node.rotation.y)).toBe(true);
        expect(Number.isFinite(node.rotation.z)).toBe(true);
      });
    }
    disposeProceduralMascot(mascot);
  });
});

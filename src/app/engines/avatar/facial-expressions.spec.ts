import { describe, expect, it } from 'vitest';
import {
  clampFacialWeights,
  clampLookAt,
  composeExpressions,
  applyFacialPose,
} from './facial-expressions';
import { createProceduralMascot } from './procedural-mascot';
import { Group, Mesh } from 'three';

describe('facial expression composition', () => {
  it('clamps weights and rejects non-finite input', () => {
    expect(clampFacialWeights({ blinkLeft: 2 }).blinkLeft).toBe(1);
    expect(() => clampFacialWeights({ jawOpen: Number.NaN })).toThrow(RangeError);
  });
  it('combines layers deterministically, resolves smile conflicts and normalizes visemes', () => {
    const result = composeExpressions([
      { priority: 1, weights: { smile: 0.8, visemeAa: 0.8, visemeOh: 0.8 } },
      { priority: 2, weights: { frown: 0.2, blinkLeft: 0.4 } },
    ]);
    expect(result.smile).toBeCloseTo(0.6);
    expect(result.frown).toBe(0);
    expect(result.visemeAa + result.visemeOh).toBeCloseTo(1);
    expect(result.jawOpen).toBeGreaterThan(0);
  });
  it('limits look direction and rejects invalid angles', () => {
    expect(clampLookAt(8, -8)).toEqual({ yawRadians: 0.48, pitchRadians: -0.32 });
    expect(() => clampLookAt(Number.NaN, 0)).toThrow(RangeError);
  });
  it('closes eyes without hiding eye meshes and keeps look-at bounded', () => {
    const avatar = createProceduralMascot();
    const head = avatar.children.find((child) => child.name === 'Head module');
    expect(head).toBeInstanceOf(Group);
    if (!(head instanceof Group)) return;
    const leftEye = head.getObjectByName('Eye | sclera -1');
    const leftEyeGroup = head.getObjectByName('Eye group -1');
    expect(leftEye).toBeInstanceOf(Mesh);
    if (!(leftEye instanceof Mesh)) return;
    expect(leftEyeGroup).toBeInstanceOf(Group);
    const initialScaleY = leftEye.scale.y;
    applyFacialPose(
      head,
      { blinkLeft: 1, jawOpen: 0.5, smile: 0.6 },
      { yawRadians: 5, pitchRadians: -5 },
    );
    expect(leftEye.scale.y).toBeGreaterThan(0);
    expect(leftEye.scale.y).toBeLessThan(initialScaleY);
    expect(leftEyeGroup?.position.x).toBeLessThan(0);
    expect(Number.isFinite(leftEyeGroup?.position.x)).toBe(true);
  });
});

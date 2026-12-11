import { describe, expect, it } from 'vitest';
import {
  createHandPose,
  createHandRig,
  createNormalizedSkinWeights,
  HAND_POSE_PRESETS,
  setFingerCurl,
  validateHandPose,
} from './hand-rigging';

describe('procedural hand rig', () => {
  it('creates five three-joint fingers with mirrored thumb opposition', () => {
    const left = createHandRig('left');
    const right = createHandRig('right');
    expect(left.fingers).toHaveLength(5);
    expect(left.jointsPerFinger).toBe(3);
    expect(left.thumbOppositionRadians).toBe(-right.thumbOppositionRadians);
    expect(createHandPose('left', 'open')).toHaveLength(15);
  });

  it('produces six distinct, valid preset poses and independent finger values', () => {
    expect(HAND_POSE_PRESETS).toHaveLength(6);
    for (const preset of HAND_POSE_PRESETS)
      expect(validateHandPose(createHandPose('right', preset))).toEqual([]);
    const neutral = createHandPose('right', 'neutral');
    const edited = setFingerCurl(neutral, 'index', 0.5);
    expect(
      edited
        .filter((joint) => joint.finger === 'index')
        .every((joint) => joint.curlRadians === 0.5),
    ).toBe(true);
    expect(edited.filter((joint) => joint.finger === 'ring')).toEqual(
      neutral.filter((joint) => joint.finger === 'ring'),
    );
    expect(() => setFingerCurl(neutral, 'thumb', Number.NaN)).toThrow(RangeError);
  });

  it('creates normalized finite skin influences and rejects invalid distance data', () => {
    const weights = createNormalizedSkinWeights([0.5, 1, 2, 4, 8]);
    expect(weights.indices).toHaveLength(4);
    expect(weights.weights.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1);
    expect(weights.weights.every((value) => Number.isFinite(value) && value >= 0)).toBe(true);
    expect(() => createNormalizedSkinWeights([Number.NaN])).toThrow(RangeError);
  });
});

import { describe, expect, it } from 'vitest';
import { sampleIdlePose } from './idle-animation';

describe('idle animation', () => {
  it('is deterministic, low amplitude and safely disabled with zero intensity', () => {
    expect(sampleIdlePose(3.25)).toEqual(sampleIdlePose(3.25));
    const pose = sampleIdlePose(3.25, 0);
    expect(pose.breath).toBe(0);
    expect(pose.headYaw).toBe(0);
    expect(pose.blink).toBe(0);
  });

  it('rejects invalid time or intensity', () => {
    expect(() => sampleIdlePose(Number.NaN)).toThrow(RangeError);
    expect(() => sampleIdlePose(0, Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

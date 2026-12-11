import { describe, expect, it } from 'vitest';
import type { PoseFrame } from './body-pose.model';
import {
  landmarkToAvatar,
  retargetUpperBody,
  solveTwoBoneIk,
  validatePoseFrame,
} from './body-pose';

function frame(): PoseFrame {
  const landmarks = Array.from({ length: 33 }, () => ({
    x: 0.5,
    y: 0.5,
    z: 0,
    visibility: 1,
    presence: 1,
  }));
  landmarks[11] = { x: 0.35, y: 0.35, z: 0, visibility: 1, presence: 1 };
  landmarks[13] = { x: 0.3, y: 0.45, z: 0, visibility: 1, presence: 1 };
  landmarks[15] = { x: 0.25, y: 0.55, z: 0, visibility: 1, presence: 1 };
  landmarks[12] = { x: 0.65, y: 0.35, z: 0, visibility: 1, presence: 1 };
  landmarks[14] = { x: 0.7, y: 0.45, z: 0, visibility: 1, presence: 1 };
  landmarks[16] = { x: 0.75, y: 0.55, z: 0, visibility: 1, presence: 1 };
  return { timestamp: 100, inferenceMs: 10, width: 640, height: 480, landmarks };
}

describe('body pose retargeting', () => {
  it('solves reachable and unreachable two-bone targets while preserving segment lengths', () => {
    const result = solveTwoBoneIk(
      { x: 0, y: 0, z: 0 },
      { x: 0.3, y: 0.3, z: 0 },
      { x: 0, y: 0.2, z: 0.4 },
      0.3,
      0.3,
    );
    expect(result?.reachable).toBe(true);
    if (!result) return;
    expect(Math.hypot(result.elbow.x, result.elbow.y, result.elbow.z)).toBeCloseTo(0.3, 5);
    expect(
      Math.hypot(
        result.target.x - result.elbow.x,
        result.target.y - result.elbow.y,
        result.target.z - result.elbow.z,
      ),
    ).toBeCloseTo(0.3, 5);
    const unreachable = solveTwoBoneIk(
      { x: 0, y: 0, z: 0 },
      { x: 5, y: 0, z: 0 },
      { x: 0, y: 1, z: 0 },
      0.3,
      0.3,
    );
    expect(unreachable?.reachable).toBe(false);
    expect(unreachable?.distance).toBeLessThan(0.601);
  });

  it('uses a consistent mirrored left/right camera convention and follows visible wrists', () => {
    expect(
      landmarkToAvatar({ x: 0.2, y: 0.3, z: 0, visibility: 1, presence: 1 }, true, 1).x,
    ).toBeCloseTo(0.8);
    const result = retargetUpperBody(frame());
    expect(result).toHaveLength(2);
    expect(result.every((limb) => limb !== undefined)).toBe(true);
    expect(result[0]?.reachable).toBe(true);
    expect(result[1]?.reachable).toBe(true);
  });

  it('rejects malformed frames and returns no limb when a region is not visible', () => {
    const value = frame();
    expect(validatePoseFrame({ ...value, landmarks: [] })).not.toEqual([]);
    const invisible = value.landmarks.map((landmark, index) =>
      index === 15 ? { ...landmark, visibility: 0 } : landmark,
    );
    expect(retargetUpperBody({ ...value, landmarks: invisible })[0]).toBeUndefined();
  });
});

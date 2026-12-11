import { describe, expect, it } from 'vitest';
import { convertPose } from './coordinate-adapter';
import type { CoordinateTransform } from './avatar.model';

describe('coordinate adapter', () => {
  const transform: CoordinateTransform = {
    sourceFrame: 'camera',
    targetFrame: 'bone-local',
    translationMeters: { x: 1, y: 2, z: 3 },
    rotation: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
  };

  it('converts camera positions and rotations into the requested target frame', () => {
    const pose = convertPose(
      { position: { x: 0.5, y: 1, z: -2 }, rotation: { x: 0, y: 0, z: 0, w: 1 } },
      transform,
    );
    expect(pose.position).toEqual({ x: 1.5, y: 3, z: 1 });
    expect(pose.rotation).toEqual({ x: 0, y: 0, z: 0, w: 1 });
  });

  it('applies explicit frame rotation without relying on rig-provider defaults', () => {
    const pose = convertPose(
      { position: { x: 1, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 } },
      {
        ...transform,
        translationMeters: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: Math.SQRT1_2, w: Math.SQRT1_2 },
      },
    );
    expect(pose.position.x).toBeCloseTo(0);
    expect(pose.position.y).toBeCloseTo(1);
  });

  it('rejects zero scales and non-finite data', () => {
    expect(() =>
      convertPose(
        { position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 } },
        { ...transform, scale: { x: 0, y: 1, z: 1 } },
      ),
    ).toThrow(/non-zero/);
    expect(() =>
      convertPose(
        { position: { x: Number.NaN, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 } },
        transform,
      ),
    ).toThrow(/non-finite/);
  });
});

import { Matrix4 } from 'three';
import { describe, expect, it } from 'vitest';
import type { FaceTrackingSample } from './face-retargeting.model';
import { FaceRetargetingSession, validateFaceTransformationMatrix } from './face-retargeting';

const identity = new Matrix4().toArray();
function sample(
  timestamp: number,
  scores: Readonly<Record<string, number>> = {},
  rotationY = 0,
): FaceTrackingSample {
  return {
    timestamp,
    inferenceMs: 14,
    blendshapes: Object.entries(scores).map(([categoryName, score]) => ({ categoryName, score })),
    transformationMatrix: new Matrix4().makeRotationY(rotationY).toArray(),
  };
}

describe('FaceRetargetingSession', () => {
  it('maps available blendshape categories to bounded avatar channels and head rotation', () => {
    const session = new FaceRetargetingSession();
    const pose = session.update(
      sample(
        100,
        { eyeBlinkLeft: 0.9, mouthSmileLeft: 0.8, mouthSmileRight: 0.6, jawOpen: 0.7 },
        0.25,
      ),
      100,
    );
    expect(pose).toBeDefined();
    if (!pose) return;
    expect(pose?.weights.blinkLeft).toBeCloseTo(0.9);
    expect(pose?.weights.smile).toBeCloseTo(0.7);
    expect(pose?.weights.jawOpen).toBeCloseTo(0.7);
    expect(pose?.weights.blinkRight).toBe(0);
    expect(pose?.lookAt.yawRadians).toBeCloseTo(0.25);
    expect(
      Math.hypot(
        pose.headRotation.x,
        pose.headRotation.y,
        pose.headRotation.z,
        pose.headRotation.w,
      ),
    ).toBeCloseTo(1, 5);
  });

  it('subtracts neutral offsets and head reference rotation during calibration', () => {
    const session = new FaceRetargetingSession();
    expect(
      session.calibrateNeutral(sample(100, { eyeBlinkLeft: 0.2, mouthSmileLeft: 0.15 }, 0.3)),
    ).toBe(true);
    const pose = session.update(sample(133, { eyeBlinkLeft: 0.2, mouthSmileLeft: 0.15 }, 0.3), 133);
    expect(pose?.weights.blinkLeft).toBe(0);
    expect(pose?.weights.smile).toBe(0);
    expect(pose?.headRotation.x).toBeCloseTo(0, 5);
    expect(pose?.headRotation.y).toBeCloseTo(0, 5);
    expect(pose?.headRotation.z).toBeCloseTo(0, 5);
    expect(pose?.headRotation.w).toBeCloseTo(1, 5);
  });

  it('treats unavailable categories as neutral and rejects invalid matrices and scores', () => {
    const session = new FaceRetargetingSession();
    expect(session.update(sample(100), 100)?.categoryCount).toBe(0);
    expect(
      session.update({ ...sample(133), blendshapes: [{ categoryName: 'jawOpen', score: 2 }] }, 133),
    ).toBeUndefined();
    expect(validateFaceTransformationMatrix(identity)).toEqual([]);
    expect(validateFaceTransformationMatrix([1, 2])).not.toEqual([]);
    expect(
      validateFaceTransformationMatrix(new Matrix4().makeScale(9, 1, 1).toArray()),
    ).not.toEqual([]);
  });

  it('holds face pose briefly and then eases to neutral after loss', () => {
    const session = new FaceRetargetingSession();
    expect(session.update(sample(100, { eyeBlinkLeft: 1, jawOpen: 0.8 }, 0.35), 100)?.state).toBe(
      'tracking',
    );
    expect(session.update(undefined, 200)?.state).toBe('lost');
    expect(session.update(undefined, 500)?.state).toBe('reacquiring');
    expect(session.update(undefined, 600)?.state).toBe('reacquiring');
    expect(session.update(undefined, 3000)?.state).toBe('lost');
  });

  it('rejects invalid sensitivity', () => {
    const session = new FaceRetargetingSession();
    expect(() =>
      session.setSensitivity({
        expressions: 3,
        headRotation: 1,
        smoothingSeconds: 0.1,
        holdSeconds: 0.2,
      }),
    ).toThrow(RangeError);
  });
});

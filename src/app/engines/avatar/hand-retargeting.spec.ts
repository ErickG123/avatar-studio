import { describe, expect, it } from 'vitest';
import type { HandTrackingFrame, TrackedHand } from '../tracking/hand-tracking.model';
import { HandRetargetingSession } from './hand-retargeting';

function makeHand(handedness: 'Left' | 'Right', trackId: number, bent = false): TrackedHand {
  const positions: Array<{ x: number; y: number; z: number }> = Array.from({ length: 21 }, () => ({
    x: 0,
    y: 0,
    z: 0,
  }));
  positions[0] = { x: 0, y: 0, z: 0 };
  const fingers = [
    { ids: [1, 2, 3, 4], x: -0.1, y: 0.02 },
    { ids: [5, 6, 7, 8], x: -0.05, y: 0.08 },
    { ids: [9, 10, 11, 12], x: 0, y: 0.09 },
    { ids: [13, 14, 15, 16], x: 0.04, y: 0.08 },
    { ids: [17, 18, 19, 20], x: 0.08, y: 0.07 },
  ];
  for (const [fingerIndex, finger] of fingers.entries()) {
    const [mcp, pip, dip, tip] = finger.ids;
    positions[mcp!] = { x: finger.x, y: finger.y, z: 0 };
    if (fingerIndex === 0) {
      positions[pip!] = { x: -0.14, y: 0.05, z: 0 };
      positions[dip!] = { x: -0.16, y: 0.04, z: 0 };
      positions[tip!] = { x: -0.18, y: 0, z: 0 };
    } else {
      const spread = fingerIndex - 2;
      positions[pip!] = { x: finger.x + (bent ? 0.025 : 0), y: finger.y + 0.06, z: 0 };
      positions[dip!] = {
        x: finger.x + (bent ? 0.055 : 0),
        y: finger.y + (bent ? 0.075 : 0.12),
        z: 0,
      };
      positions[tip!] = {
        x: finger.x + (bent ? 0.085 : 0),
        y: finger.y + (bent ? 0.04 : 0.18),
        z: 0,
      };
      positions[mcp!]!.x += spread * 0.002;
    }
  }
  const worldLandmarks = positions;
  const landmarks = positions.map(({ x, y, z }) => ({
    x: Math.min(1, Math.max(0, x + 0.5)),
    y: Math.min(1, Math.max(0, 0.5 - y)),
    z,
  }));
  return { handedness, handednessScore: 0.98, landmarks, worldLandmarks, trackId };
}

function frame(timestamp: number, hands: readonly TrackedHand[]): HandTrackingFrame {
  return { timestamp, width: 640, height: 480, inferenceMs: 12, hands };
}

describe('HandRetargetingSession', () => {
  it('maps anatomical handedness to canonical side and emits 15 finite bounded joints', () => {
    const session = new HandRetargetingSession();
    const result = session.update(frame(100, [makeHand('Left', 4), makeHand('Right', 8)]));
    expect(result.map(({ side }) => side)).toEqual(['left', 'right']);
    expect(result.every(({ joints }) => joints.length === 15)).toBe(true);
    expect(result.every(({ boneRotations }) => Object.keys(boneRotations).length === 16)).toBe(
      true,
    );
    for (const pose of result) {
      expect(
        pose.joints.every(
          (joint) =>
            Number.isFinite(joint.curlRadians) &&
            joint.curlRadians >= 0 &&
            joint.curlRadians <= Math.PI * 0.78,
        ),
      ).toBe(true);
      expect(
        Math.hypot(
          pose.wristRotation.x,
          pose.wristRotation.y,
          pose.wristRotation.z,
          pose.wristRotation.w,
        ),
      ).toBeCloseTo(1, 5);
      for (const rotation of Object.values(pose.boneRotations)) {
        expect(rotation).toBeDefined();
        if (!rotation) continue;
        expect(Math.hypot(rotation.x, rotation.y, rotation.z, rotation.w)).toBeCloseTo(1, 5);
      }
    }
  });

  it('calibrates a neutral hand and does not treat provider world origin as avatar position', () => {
    const session = new HandRetargetingSession();
    const hand = makeHand('Right', 2);
    expect(session.calibrateNeutral(hand)).toBe(true);
    const pose = session.update(frame(200, [hand]))[0];
    expect(pose?.joints.every(({ curlRadians }) => curlRadians === 0)).toBe(true);
    expect(pose?.wristRotation).toEqual({ x: 0, y: 0, z: 0, w: 1 });
    expect(pose).not.toHaveProperty('position');
  });

  it('rejects degenerate palm bases without emitting NaN transforms', () => {
    const session = new HandRetargetingSession();
    const valid = makeHand('Right', 1);
    const collapsed = {
      ...valid,
      worldLandmarks: valid.worldLandmarks.map(() => ({ x: 1, y: 1, z: 1 })),
    };
    expect(session.update(frame(100, [collapsed]))).toEqual([]);
  });

  it('rejects missing and non-finite world landmarks during calibration', () => {
    const session = new HandRetargetingSession();
    const hand = makeHand('Right', 1);
    expect(session.calibrateNeutral({ ...hand, worldLandmarks: [] })).toBe(false);
    expect(
      session.calibrateNeutral({
        ...hand,
        worldLandmarks: hand.worldLandmarks.map(() => ({ x: Number.NaN, y: 0, z: 0 })),
      }),
    ).toBe(false);
  });

  it('holds briefly on loss, then smoothly reacquires neutral and resumes tracking', () => {
    const session = new HandRetargetingSession();
    const hand = makeHand('Right', 1, true);
    expect(session.update(frame(100, [hand]))[0]?.state).toBe('tracking');
    expect(session.update(frame(200, []))[0]?.state).toBe('lost');
    expect(session.update(frame(500, []))[0]?.state).toBe('reacquiring');
    expect(session.update(frame(550, [makeHand('Right', 1)]))[0]?.state).toBe('reacquiring');
    expect(session.update(frame(600, [makeHand('Right', 1)]))[0]?.state).toBe('tracking');
  });

  it('rejects invalid sensitivity settings', () => {
    const session = new HandRetargetingSession();
    expect(() =>
      session.setSensitivity({
        fingerCurl: 3,
        fingerSpread: 1,
        wrist: 1,
        smoothingSeconds: 0.1,
        holdSeconds: 0.1,
      }),
    ).toThrow(RangeError);
  });
});

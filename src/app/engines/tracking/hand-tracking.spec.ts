import { describe, expect, it } from 'vitest';
import {
  HAND_CONNECTIONS,
  HAND_LANDMARK_COUNT,
  TemporalHandAssociator,
  validateHandFrame,
} from './hand-tracking';
import type { HandTrackingFrame, TrackedHand } from './hand-tracking.model';

function hand(x: number, handedness: 'Left' | 'Right', trackId: number): TrackedHand {
  const landmarks = Array.from({ length: HAND_LANDMARK_COUNT }, (_, index) => ({
    x: index === 0 ? x : x + index / 100,
    y: 0.5,
    z: 0,
  }));
  const worldLandmarks = Array.from({ length: HAND_LANDMARK_COUNT }, () => ({ x: 0, y: 0, z: 0 }));
  return { handedness, handednessScore: 0.92, landmarks, worldLandmarks, trackId };
}

describe('local hand tracking contracts', () => {
  it('validates zero, one and two hand frames with 21 landmarks', () => {
    const base: HandTrackingFrame = {
      timestamp: 1,
      width: 640,
      height: 480,
      hands: [],
      inferenceMs: 4,
    };
    expect(validateHandFrame(base)).toEqual([]);
    expect(validateHandFrame({ ...base, hands: [hand(0.2, 'Left', 1)] })).toEqual([]);
    expect(
      validateHandFrame({ ...base, hands: [hand(0.2, 'Left', 1), hand(0.8, 'Right', 2)] }),
    ).toEqual([]);
    expect(HAND_CONNECTIONS).toHaveLength(21);
  });

  it('retains track identity through order changes and crossing positions', () => {
    const tracker = new TemporalHandAssociator();
    const first = tracker.associate([hand(0.3, 'Left', 0), hand(0.7, 'Right', 0)]);
    const crossed = tracker.associate([hand(0.68, 'Right', 0), hand(0.32, 'Left', 0)]);
    expect(crossed[0].trackId).toBe(first[1].trackId);
    expect(crossed[1].trackId).toBe(first[0].trackId);
  });

  it('rejects malformed values without inventing landmark confidence', () => {
    const malformed = hand(0.2, 'Left', 1);
    const invalid = { ...malformed, landmarks: [{ x: Number.NaN, y: 0, z: 0 }] };
    const frame: HandTrackingFrame = {
      timestamp: 1,
      width: 640,
      height: 480,
      hands: [invalid],
      inferenceMs: 3,
    };
    expect(validateHandFrame(frame).join(' ')).toMatch(/21 normalized/);
    expect(validateHandFrame(frame).join(' ')).toMatch(/finite/);
  });
});

import { describe, expect, it } from 'vitest';
import {
  parseMotionRecording,
  sampleMotionRecording,
  slerp,
  trimMotionRecording,
} from './motion-recording';
import type { MotionRecording } from './motion-recording.model';

const recording: MotionRecording = {
  id: 'test-recording',
  schemaVersion: 1,
  rigId: 'avatarforge-human-v1',
  createdAt: '2026-12-11T00:00:00.000Z',
  samplingIntervalMs: 100,
  calibration: { coordinateFrame: 'canonical-y-up' },
  frames: [
    {
      timeMs: 0,
      bones: { head: { x: 0, y: 0, z: 0, w: 1 } },
      expressions: { jawOpen: 0 },
      events: ['start'],
    },
    {
      timeMs: 100,
      bones: { head: { x: 0, y: 0.7071068, z: 0, w: 0.7071068 } },
      expressions: { jawOpen: 1 },
      events: ['turn'],
    },
  ],
};

describe('motion recordings', () => {
  it('round-trips validated recordings and rejects non-finite values', () => {
    expect(parseMotionRecording(JSON.parse(JSON.stringify(recording)))).toEqual(recording);
    const invalid = {
      ...recording,
      frames: [
        recording.frames[0]!,
        { ...recording.frames[1]!, expressions: { jawOpen: Number.NaN } },
      ],
    };
    expect(() => parseMotionRecording(invalid)).toThrow();
  });

  it('seeks deterministically with normalized quaternion slerp and expression interpolation', () => {
    const first = sampleMotionRecording(recording, 0);
    const middle = sampleMotionRecording(recording, 50);
    expect(first.expressions['jawOpen']).toBe(0);
    expect(middle.expressions['jawOpen']).toBe(0.5);
    expect(
      Math.hypot(
        middle.bones['head']!.x,
        middle.bones['head']!.y,
        middle.bones['head']!.z,
        middle.bones['head']!.w,
      ),
    ).toBeCloseTo(1);
    expect(sampleMotionRecording(recording, 50)).toEqual(middle);
    expect(sampleMotionRecording(recording, -10).events).toEqual(['start']);
    expect(sampleMotionRecording(recording, 1000).events).toEqual(['turn']);
  });

  it('trims into a new recording and preserves the source', () => {
    const trimmed = trimMotionRecording(recording, 50, 100);
    expect(trimmed.id).not.toBe(recording.id);
    expect(trimmed.frames[0]!.timeMs).toBe(0);
    expect(trimmed.frames.at(-1)!.timeMs).toBe(50);
    expect(recording.frames[0]!.timeMs).toBe(0);
  });

  it('normalizes interpolation output and rejects zero quaternions', () => {
    expect(slerp({ x: 0, y: 0, z: 0, w: 1 }, { x: 0, y: 0, z: 0, w: -1 }, 0.5)).toEqual({
      x: 0,
      y: 0,
      z: 0,
      w: 1,
    });
    const invalid = {
      ...recording,
      frames: [
        { ...recording.frames[0]!, bones: { head: { x: 0, y: 0, z: 0, w: 0 } } },
        recording.frames[1]!,
      ],
    };
    expect(() => parseMotionRecording(invalid)).toThrow();
  });
});

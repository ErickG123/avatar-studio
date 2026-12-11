import type { QuaternionValue } from '../avatar/avatar.model';

export interface MotionPoseFrame {
  timeMs: number;
  bones: Readonly<Record<string, QuaternionValue>>;
  expressions: Readonly<Record<string, number>>;
  events: readonly string[];
}

export interface MotionRecording {
  id: string;
  schemaVersion: 1;
  rigId: string;
  createdAt: string;
  samplingIntervalMs: number;
  calibration: Readonly<Record<string, number | string>>;
  frames: readonly MotionPoseFrame[];
}

export interface MotionPoseSample {
  bones: Readonly<Record<string, QuaternionValue>>;
  expressions: Readonly<Record<string, number>>;
  events: readonly string[];
}

export const MAX_RECORDING_DURATION_MS = 300_000;
export const MAX_RECORDING_BYTES = 50_000_000;

export type MotionProfile = 'hands' | 'face' | 'upper-body' | 'complete';
export type MotionSource = 'hands' | 'face' | 'pose';
export type MotionSessionState = 'idle' | 'starting' | 'running' | 'paused' | 'stopping' | 'error';

export interface MotionObservation<T = unknown> {
  readonly source: MotionSource;
  readonly timestamp: number;
  readonly inferenceMs: number;
  readonly data: T;
}

export interface MotionFrame {
  readonly timestamp: number;
  readonly profile: MotionProfile;
  readonly observations: Readonly<Partial<Record<MotionSource, MotionObservation>>>;
  readonly staleSources: readonly MotionSource[];
}

export interface MotionMetrics {
  readonly cameraFps: number;
  readonly renderFps: number;
  readonly trackingFps: number;
  readonly inferenceP50Ms: number;
  readonly inferenceP95Ms: number;
  readonly droppedFrames: number;
  readonly estimatedResultAgeMs: number;
}

export interface MotionProfileDefinition {
  readonly id: MotionProfile;
  readonly sources: readonly MotionSource[];
  readonly priority: readonly MotionSource[];
  readonly experimental?: boolean;
}

export const MOTION_PROFILES: Readonly<Record<MotionProfile, MotionProfileDefinition>> = {
  hands: { id: 'hands', sources: ['hands'], priority: ['hands'] },
  face: { id: 'face', sources: ['face'], priority: ['face'] },
  'upper-body': { id: 'upper-body', sources: ['pose', 'hands'], priority: ['hands', 'pose'] },
  complete: {
    id: 'complete',
    sources: ['pose', 'hands', 'face'],
    priority: ['hands', 'pose', 'face'],
    experimental: true,
  },
};

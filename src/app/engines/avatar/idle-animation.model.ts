import type { LookAtAngles } from './facial-expression.model';

export interface IdlePose {
  readonly breath: number;
  readonly headYaw: number;
  readonly headPitch: number;
  readonly blink: number;
  readonly gaze: LookAtAngles;
}

export interface IdleAnimationSettings {
  readonly enabled: boolean;
  readonly intensity: number;
  readonly captureOwnsHead: boolean;
  readonly captureOwnsFace: boolean;
}

export const DEFAULT_IDLE_SETTINGS: IdleAnimationSettings = {
  enabled: false,
  intensity: 1,
  captureOwnsHead: false,
  captureOwnsFace: false,
};

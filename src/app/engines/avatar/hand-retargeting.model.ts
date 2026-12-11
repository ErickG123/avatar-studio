import type { BoneId, QuaternionValue } from './avatar.model';
import type { HandSide } from './hand-rigging.model';

export type HandRetargetingState = 'tracking' | 'lost' | 'reacquiring';

export interface RetargetingSensitivity {
  readonly fingerCurl: number;
  readonly fingerSpread: number;
  readonly wrist: number;
  readonly smoothingSeconds: number;
  readonly holdSeconds: number;
}

export interface RetargetedHandPose {
  readonly side: HandSide;
  readonly trackId: number;
  readonly timestamp: number;
  readonly state: HandRetargetingState;
  readonly wristRotation: QuaternionValue;
  readonly boneRotations: Readonly<Partial<Record<BoneId, QuaternionValue>>>;
  readonly joints: readonly {
    readonly finger: 'thumb' | 'index' | 'middle' | 'ring' | 'little';
    readonly joint: 0 | 1 | 2;
    readonly curlRadians: number;
    readonly spreadRadians: number;
  }[];
}

export const DEFAULT_RETARGETING_SENSITIVITY: RetargetingSensitivity = {
  fingerCurl: 1,
  fingerSpread: 1,
  wrist: 1,
  smoothingSeconds: 0.075,
  holdSeconds: 0.18,
};

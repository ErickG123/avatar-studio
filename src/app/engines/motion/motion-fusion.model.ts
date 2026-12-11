import type { BoneId, QuaternionValue } from '../avatar/avatar.model';
import type { FacialWeights, LookAtAngles } from '../avatar/facial-expression.model';

export type TrackingRegionState =
  | 'disabled'
  | 'searching'
  | 'tracking'
  | 'partial'
  | 'temporarilyLost'
  | 'lost'
  | 'recovering'
  | 'error';

export type CaptureTrackingMode = 'headOnly' | 'handsOnly' | 'upperBody' | 'fullBody';

export interface MotionCaptureConfig {
  readonly mirrorMode: boolean;
  readonly enableFace: boolean;
  readonly enableHands: boolean;
  readonly enablePose: boolean;
  readonly mode: CaptureTrackingMode;
  readonly smoothing: number;
  readonly armSensitivity: number;
  readonly fingerSensitivity: number;
  readonly expressionIntensity: number;
  readonly idlePolicy: 'nonTrackedOnly' | 'disabled';
  readonly lostTimeoutMs: number;
}

export const DEFAULT_MOTION_CAPTURE_CONFIG: MotionCaptureConfig = {
  mirrorMode: true,
  enableFace: true,
  enableHands: true,
  enablePose: true,
  mode: 'upperBody',
  smoothing: 0.45,
  armSensitivity: 1,
  fingerSensitivity: 1,
  expressionIntensity: 1,
  idlePolicy: 'nonTrackedOnly',
  lostTimeoutMs: 650,
};

export interface MotionCalibrationProfile {
  readonly id: string;
  readonly neutralHeadRotation?: QuaternionValue;
  readonly updatedAt: string;
}

export interface MotionRegionStatus {
  readonly face: TrackingRegionState;
  readonly leftHand: TrackingRegionState;
  readonly rightHand: TrackingRegionState;
  readonly pose: TrackingRegionState;
}

export interface FusedAvatarMotion {
  readonly timestamp: number;
  readonly status: MotionRegionStatus;
  readonly updatedBonesCount: number;
  readonly boneRotations: Readonly<Partial<Record<BoneId, QuaternionValue>>>;
  readonly facialWeights: FacialWeights;
  readonly lookAt: LookAtAngles;
  readonly headRotation: QuaternionValue;
  readonly allowIdleForHead: boolean;
  readonly allowIdleForArms: boolean;
}

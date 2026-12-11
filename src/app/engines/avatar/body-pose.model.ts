import type { QuaternionValue, Vector3Value } from './avatar.model';

export interface PoseLandmark {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly visibility: number;
  readonly presence: number;
}

export interface PoseFrame {
  readonly timestamp: number;
  readonly inferenceMs: number;
  readonly width: number;
  readonly height: number;
  readonly landmarks: readonly PoseLandmark[];
}

export type BodySide = 'left' | 'right';
export type BodyRegionState = 'tracking' | 'lost' | 'reacquiring';

export interface TwoBoneIkResult {
  readonly elbow: Vector3Value;
  readonly target: Vector3Value;
  readonly reachable: boolean;
  readonly distance: number;
}

export interface RetargetedLimb {
  readonly side: BodySide;
  readonly shoulder: Vector3Value;
  readonly elbow: Vector3Value;
  readonly wrist: Vector3Value;
  readonly reachable: boolean;
  readonly state: BodyRegionState;
}

export interface RetargetedBodyPose {
  readonly timestamp: number;
  readonly scaleMetersPerUnit: number;
  readonly shoulderCenter: Vector3Value;
  readonly hipCenter: Vector3Value;
  readonly limbs: readonly RetargetedLimb[];
  readonly mode: 'upper-body' | 'full-body';
  readonly experimental: boolean;
}

export interface BodyPoseOptions {
  readonly mode: 'upper-body' | 'full-body';
  readonly mirrorX: boolean;
  readonly minimumVisibility: number;
  readonly armLengths: readonly [number, number];
  readonly poleDistance: number;
}

export const DEFAULT_BODY_POSE_OPTIONS: BodyPoseOptions = {
  mode: 'upper-body',
  mirrorX: true,
  minimumVisibility: 0.45,
  armLengths: [0.29, 0.26],
  poleDistance: 0.25,
};

export interface UpperBodyBonePose {
  readonly timestamp: number;
  readonly spine?: QuaternionValue;
  readonly upperArmLeft?: QuaternionValue;
  readonly lowerArmLeft?: QuaternionValue;
  readonly upperArmRight?: QuaternionValue;
  readonly lowerArmRight?: QuaternionValue;
  readonly leftConfidence: number;
  readonly rightConfidence: number;
  readonly partialLeft: boolean;
  readonly partialRight: boolean;
}

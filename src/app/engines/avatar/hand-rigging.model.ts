export type HandSide = 'left' | 'right';
export type FingerId = 'thumb' | 'index' | 'middle' | 'ring' | 'little';
export type HandPosePreset = 'neutral' | 'open' | 'fist' | 'pinch' | 'point' | 'vSign';

export interface HandJointPose {
  readonly side: HandSide;
  readonly finger: FingerId;
  readonly joint: 0 | 1 | 2;
  readonly curlRadians: number;
  readonly spreadRadians: number;
}

export interface HandRigDefinition {
  readonly side: HandSide;
  readonly fingers: readonly FingerId[];
  readonly jointsPerFinger: 3;
  readonly curlLimitRadians: number;
  readonly thumbOppositionRadians: number;
}

export interface SkinWeightSet {
  readonly indices: readonly [number, number, number, number];
  readonly weights: readonly [number, number, number, number];
}

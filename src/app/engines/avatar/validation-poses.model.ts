import type { FacialWeights } from './facial-expression.model';

export type ValidationPoseId =
  | 'neutral'
  | 'aPose'
  | 'tPose'
  | 'crossedArms'
  | 'handNearChin'
  | 'wave'
  | 'pointing'
  | 'presentation'
  | 'smile'
  | 'armsUp'
  | 'closedFists'
  | 'openHands';

export interface BoneEulerDegrees {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface ValidationPoseDefinition {
  readonly id: ValidationPoseId;
  readonly bones: Readonly<Record<string, BoneEulerDegrees>>;
  readonly facial: FacialWeights;
}

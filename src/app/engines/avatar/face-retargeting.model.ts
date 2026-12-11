import type { QuaternionValue } from './avatar.model';
import type { FacialChannel, FacialWeights, LookAtAngles } from './facial-expression.model';

export type FaceTrackingState = 'tracking' | 'lost' | 'reacquiring';

export interface FaceBlendshapeScore {
  readonly categoryName: string;
  readonly score: number;
}

export interface FaceTrackingSample {
  readonly timestamp: number;
  readonly inferenceMs: number;
  readonly blendshapes: readonly FaceBlendshapeScore[];
  readonly transformationMatrix?: readonly number[];
}

export type FaceWorkerResponse =
  | { readonly type: 'ready' }
  | { readonly type: 'error'; readonly message: string }
  | {
      readonly type: 'result';
      readonly requestId: number;
      readonly timestamp: number;
      readonly inferenceMs: number;
      readonly faceCount: number;
      readonly blendshapes: readonly FaceBlendshapeScore[];
      readonly transformationMatrix?: readonly number[];
    };

export interface FaceRetargetingSensitivity {
  readonly expressions: number;
  readonly headRotation: number;
  readonly smoothingSeconds: number;
  readonly holdSeconds: number;
}

export interface RetargetedFacePose {
  readonly timestamp: number;
  readonly state: FaceTrackingState;
  readonly weights: FacialWeights;
  readonly lookAt: LookAtAngles;
  readonly headRotation: QuaternionValue;
  readonly categoryCount: number;
}

export const FACE_CHANNELS: readonly FacialChannel[] = [
  'blinkLeft',
  'blinkRight',
  'smile',
  'frown',
  'surprised',
  'browUp',
  'browDown',
  'jawOpen',
  'mouthOpen',
  'mouthPucker',
  'mouthFunnel',
  'mouthStretch',
  'mouthSmileLeft',
  'mouthSmileRight',
  'visemeAa',
  'visemeIh',
  'visemeOu',
  'visemeEe',
  'visemeOh',
];

export const DEFAULT_FACE_RETARGETING_SENSITIVITY: FaceRetargetingSensitivity = {
  expressions: 1,
  headRotation: 1,
  smoothingSeconds: 0.1,
  holdSeconds: 0.2,
};

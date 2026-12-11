export interface NormalizedHandLandmark {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
export interface WorldHandLandmark {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
export type HandednessLabel = 'Left' | 'Right';
export interface TrackedHand {
  readonly handedness: HandednessLabel;
  readonly handednessScore: number;
  readonly landmarks: readonly NormalizedHandLandmark[];
  readonly worldLandmarks: readonly WorldHandLandmark[];
  readonly trackId: number;
}
export interface HandTrackingFrame {
  readonly timestamp: number;
  readonly width: number;
  readonly height: number;
  readonly hands: readonly TrackedHand[];
  readonly inferenceMs: number;
}
export interface HandTrackingThresholds {
  readonly detection: number;
  readonly presence: number;
  readonly tracking: number;
}
export interface HandDetection {
  readonly handedness: HandednessLabel;
  readonly handednessScore: number;
  readonly landmarks: readonly NormalizedHandLandmark[];
  readonly worldLandmarks: readonly WorldHandLandmark[];
}
export type HandWorkerResponse =
  | { readonly type: 'ready' }
  | { readonly type: 'error'; readonly message: string }
  | {
      readonly type: 'result';
      readonly requestId: number;
      readonly timestamp: number;
      readonly width: number;
      readonly height: number;
      readonly inferenceMs: number;
      readonly hands: readonly HandDetection[];
    };

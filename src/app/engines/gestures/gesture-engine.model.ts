import type { HandednessLabel, NormalizedHandLandmark } from '../tracking/hand-tracking.model';

export type GestureId =
  | 'pinch'
  | 'fist'
  | 'open-palm'
  | 'v-sign'
  | 'point'
  | 'wave'
  | 'pose-sequence';
export type GesturePhase = 'begin' | 'update' | 'end';
export interface GestureHandSample {
  readonly timestamp: number;
  readonly handedness: HandednessLabel;
  readonly confidence: number;
  readonly landmarks: readonly NormalizedHandLandmark[];
}
export interface GestureEvent {
  readonly gesture: GestureId;
  readonly phase: GesturePhase;
  readonly timestamp: number;
  readonly confidence: number;
  readonly handedness: HandednessLabel;
  readonly reason?: 'released' | 'tracking-lost' | 'replaced';
}
export interface GestureOptions {
  readonly sensitivity: number;
  readonly dwellMs: number;
  readonly cooldownMs: number;
  readonly confidenceThreshold: number;
}
export const DEFAULT_GESTURE_OPTIONS: GestureOptions = {
  sensitivity: 1,
  dwellMs: 120,
  cooldownMs: 300,
  confidenceThreshold: 0.65,
};

export type ApplicationAction =
  | { readonly type: 'set-expression'; readonly expression: 'neutral' | 'happy' | 'surprised' }
  | { readonly type: 'set-camera-view'; readonly view: 'front' | 'side' | 'back' | 'threeQuarter' }
  | { readonly type: 'set-background'; readonly background: 'studio' | 'gradient' | 'transparent' }
  | { readonly type: 'toggle-effect'; readonly effect: 'grid' | 'axes' | 'shadows' }
  | { readonly type: 'apply-pose'; readonly pose: 'neutral' | 'open' | 'fist' | 'point' | 'vSign' }
  | { readonly type: 'toggle-recording'; readonly requiresConfirmation: true };
export interface GestureBinding {
  readonly gesture: GestureId;
  readonly action: ApplicationAction;
  readonly enabled: boolean;
}
export interface GestureBindingDocument {
  readonly schemaVersion: 1;
  readonly bindings: readonly GestureBinding[];
}

import type { Object3D } from 'three';

export type CameraPreset = 'front' | 'side' | 'back' | 'threeQuarter';
export type RendererStatus = 'ready' | 'unavailable' | 'contextLost' | 'disposed';

export interface RendererMetrics {
  readonly fps: number;
  readonly frameTimeMs: number;
  readonly drawCalls: number;
  readonly triangles: number;
}

export interface SceneSelection {
  readonly object: Object3D;
  readonly name: string;
}

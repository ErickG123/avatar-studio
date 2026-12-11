import type { CameraPreset } from '../rendering/rendering.model';

export type SceneBackgroundMode = 'solid' | 'transparent' | 'chroma';
export type SceneFraming = 'bust' | 'full-body';

export interface SceneRecipe {
  id: string;
  schemaVersion: 1;
  name: string;
  preset: 'studio' | 'manga' | 'corporate-future' | 'custom';
  camera: CameraPreset;
  framing: SceneFraming;
  backgroundMode: SceneBackgroundMode;
  backgroundColor: string;
  effects: { aura: boolean; particles: boolean };
  updatedAt: string;
}

export const SCENE_PRESETS: readonly SceneRecipe[] = [
  {
    id: 'studio',
    schemaVersion: 1,
    name: 'Studio',
    preset: 'studio',
    camera: 'threeQuarter',
    framing: 'full-body',
    backgroundMode: 'solid',
    backgroundColor: '#171b25',
    effects: { aura: false, particles: false },
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'manga',
    schemaVersion: 1,
    name: 'Manga Stage',
    preset: 'manga',
    camera: 'front',
    framing: 'full-body',
    backgroundMode: 'solid',
    backgroundColor: '#311f54',
    effects: { aura: true, particles: false },
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'corporate-future',
    schemaVersion: 1,
    name: 'Future Office',
    preset: 'corporate-future',
    camera: 'threeQuarter',
    framing: 'bust',
    backgroundMode: 'solid',
    backgroundColor: '#123340',
    effects: { aura: false, particles: true },
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

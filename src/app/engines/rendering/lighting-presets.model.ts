export type LightingPreset =
  | 'studio'
  | 'cinematic'
  | 'outdoor'
  | 'corporate'
  | 'neutralInspection'
  | 'chromaKey';

export interface LightingPresetDefinition {
  readonly background: string;
  readonly ambient: number;
  readonly key: string;
  readonly keyIntensity: number;
  readonly fill: string;
  readonly fillIntensity: number;
  readonly rim: string;
  readonly rimIntensity: number;
  readonly exposure: number;
}

export const LIGHTING_PRESETS: Readonly<Record<LightingPreset, LightingPresetDefinition>> = {
  studio: {
    background: '#171b25',
    ambient: 1.25,
    key: '#ffffff',
    keyIntensity: 3.2,
    fill: '#8bb7ff',
    fillIntensity: 1.4,
    rim: '#ffbd87',
    rimIntensity: 2,
    exposure: 1,
  },
  cinematic: {
    background: '#101521',
    ambient: 0.8,
    key: '#fff1dc',
    keyIntensity: 3.6,
    fill: '#426fc2',
    fillIntensity: 0.9,
    rim: '#f08758',
    rimIntensity: 2.8,
    exposure: 1.08,
  },
  outdoor: {
    background: '#b7d8ed',
    ambient: 1.7,
    key: '#fff7e9',
    keyIntensity: 2.6,
    fill: '#9dcaff',
    fillIntensity: 1.3,
    rim: '#ffffff',
    rimIntensity: 1.4,
    exposure: 1.1,
  },
  corporate: {
    background: '#dce7f3',
    ambient: 1.55,
    key: '#ffffff',
    keyIntensity: 2.8,
    fill: '#b7d5ff',
    fillIntensity: 1.2,
    rim: '#80baff',
    rimIntensity: 1.6,
    exposure: 1.02,
  },
  neutralInspection: {
    background: '#777d86',
    ambient: 1.6,
    key: '#ffffff',
    keyIntensity: 2.2,
    fill: '#ffffff',
    fillIntensity: 1.25,
    rim: '#ffffff',
    rimIntensity: 0.65,
    exposure: 1,
  },
  chromaKey: {
    background: '#00b140',
    ambient: 1.25,
    key: '#ffffff',
    keyIntensity: 2.8,
    fill: '#ffffff',
    fillIntensity: 1.1,
    rim: '#ffffff',
    rimIntensity: 1.4,
    exposure: 1,
  },
};

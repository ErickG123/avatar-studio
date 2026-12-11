import { DEFAULT_FACIAL_PROPORTIONS } from './facial-proportions.model';
import type { FacialProportions, HairParameters } from './facial-proportions.model';
import { DEFAULT_HAIR_PARAMETERS } from './facial-proportions.model';

export interface MascotParameters {
  readonly seed: number;
  readonly heightMeters: number;
  readonly shoulderWidthMeters: number;
  readonly headScale: number;
  readonly eyeScale: number;
  readonly hairVolume: number;
  readonly facialProportions: FacialProportions;
  readonly hair: HairParameters;
  readonly chestCenter: 'plate' | 'circularCore';
}

export const DEFAULT_MASCOT_PARAMETERS: MascotParameters = {
  seed: 20261211,
  heightMeters: 1.82,
  shoulderWidthMeters: 0.56,
  headScale: 1,
  eyeScale: 1,
  hairVolume: 1,
  facialProportions: DEFAULT_FACIAL_PROPORTIONS,
  hair: DEFAULT_HAIR_PARAMETERS,
  chestCenter: 'plate',
};

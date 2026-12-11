export interface FacialProportions {
  readonly headWidth: number;
  readonly headHeight: number;
  readonly headDepth: number;
  readonly foreheadHeight: number;
  readonly jawWidth: number;
  readonly jawDefinition: number;
  readonly chinLength: number;
  readonly cheekVolume: number;
  readonly cheekboneHeight: number;
  readonly eyeSocketDepth: number;
  readonly faceDepth: number;
  readonly eyeSpacing: number;
  readonly eyeSize: number;
  readonly noseWidth: number;
  readonly noseLength: number;
  readonly noseDepth: number;
  readonly noseHeight: number;
}

export const DEFAULT_FACIAL_PROPORTIONS: FacialProportions = {
  headWidth: 0.41,
  headHeight: 0.55,
  headDepth: 0.35,
  foreheadHeight: 0.17,
  jawWidth: 0.31,
  jawDefinition: 0.48,
  chinLength: 0.08,
  cheekVolume: 0.035,
  cheekboneHeight: 0.015,
  eyeSocketDepth: 0.016,
  faceDepth: 0.04,
  eyeSpacing: 0.15,
  eyeSize: 0.92,
  noseWidth: 0.055,
  noseLength: 0.105,
  noseDepth: 0.06,
  noseHeight: 0.015,
};

export interface HairParameters {
  readonly hairStyle: 'sweptLocks' | 'classicQuiff';
  readonly hairVolume: number;
  readonly hairlineHeight: number;
  readonly hairSweepDirection: number;
  readonly fringeLength: number;
  readonly quiffHeight: number;
  readonly strandDensity: number;
  readonly strandThickness: number;
  readonly sideHairVolume: number;
  readonly backHairVolume: number;
  readonly hairColor: string;
  readonly hairHighlightColor: string;
  readonly randomSeed: number;
}

export const DEFAULT_HAIR_PARAMETERS: HairParameters = {
  hairStyle: 'sweptLocks',
  hairVolume: 1,
  hairlineHeight: 0.13,
  hairSweepDirection: 1,
  fringeLength: 0.13,
  quiffHeight: 0.19,
  strandDensity: 12,
  strandThickness: 0.016,
  sideHairVolume: 0.82,
  backHairVolume: 0.78,
  hairColor: '#482619',
  hairHighlightColor: '#9b5b39',
  randomSeed: 20261211,
};

export const CLASSIC_MASCOT_HAIR_PRESET: HairParameters = {
  ...DEFAULT_HAIR_PARAMETERS,
  hairStyle: 'classicQuiff',
  strandDensity: 7,
  quiffHeight: 0.16,
};

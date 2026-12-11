import { DEFAULT_FACIAL_PROPORTIONS, DEFAULT_HAIR_PARAMETERS } from './facial-proportions.model';
import type { FacialProportions, HairParameters } from './facial-proportions.model';
import type { ArmorStyleParameters } from './presets/zeca/zeca-armor.preset';
import type { BodyProportions } from './presets/zeca/zeca-body.preset';
import type { MascotMaterialPalette } from './presets/zeca/zeca-materials.preset';

export interface MascotParameters {
  readonly engineVersion?: 'v1' | 'v2';
  readonly seed: number;
  readonly heightMeters: number;
  readonly shoulderWidthMeters: number;
  readonly headScale: number;
  readonly eyeScale: number;
  readonly hairVolume: number;
  readonly facialProportions: FacialProportions;
  readonly hair: HairParameters;
  readonly chestCenter: 'plate' | 'circularCore';
  readonly armor?: ArmorStyleParameters;
  readonly body?: BodyProportions;
  readonly materials?: MascotMaterialPalette;
}

export const LEGACY_MASCOT_PARAMETERS: MascotParameters = {
  engineVersion: 'v1',
  seed: 20261211,
  heightMeters: 1.82,
  shoulderWidthMeters: 0.56,
  headScale: 1,
  eyeScale: 1,
  hairVolume: 1,
  facialProportions: DEFAULT_FACIAL_PROPORTIONS,
  hair: DEFAULT_HAIR_PARAMETERS,
  chestCenter: 'plate',
  armor: {
    chestCenter: 'plate',
    chestStyle: 'classicInset',
    collarStyle: 'torusRing',
    waistBandStyle: 'classicBelt',
  },
  body: {
    heightMeters: 1.82,
    shoulderWidthMeters: 0.56,
    headScale: 1,
    waistWidthRatio: 0.85,
    limbSlenderness: 1,
  },
};

export const DEFAULT_MASCOT_PARAMETERS: MascotParameters = {
  engineVersion: 'v2',
  seed: 20261211,
  heightMeters: 1.82,
  shoulderWidthMeters: 0.52,
  headScale: 1.02,
  eyeScale: 1,
  hairVolume: 1,
  facialProportions: {
    headWidth: 0.39,
    headHeight: 0.538,
    headDepth: 0.345,
    foreheadHeight: 0.16,
    jawWidth: 0.282,
    jawDefinition: 0.68,
    chinLength: 0.09,
    cheekVolume: 0.032,
    cheekboneHeight: 0.02,
    eyeSocketDepth: 0.022,
    faceDepth: 0.045,
    eyeSpacing: 0.146,
    eyeSize: 0.89,
    noseWidth: 0.052,
    noseLength: 0.102,
    noseDepth: 0.058,
    noseHeight: 0.012,
  },
  hair: {
    hairStyle: 'sweptLocks',
    hairVolume: 1,
    hairlineHeight: 0.125,
    hairSweepDirection: 1,
    fringeLength: 0.12,
    quiffHeight: 0.165,
    strandDensity: 14,
    strandThickness: 0.034,
    sideHairVolume: 0.88,
    backHairVolume: 0.9,
    hairColor: '#3d2115',
    hairHighlightColor: '#6b3b23',
    randomSeed: 20261211,
  },
  chestCenter: 'plate',
  armor: {
    chestCenter: 'plate',
    chestStyle: 'contouredV',
    collarStyle: 'layeredMetallic',
    waistBandStyle: 'sleekPelvic',
    armorProfile: 'anatomicalLoft',
  },
  body: {
    heightMeters: 1.82,
    shoulderWidthMeters: 0.52,
    headScale: 1.02,
    waistWidthRatio: 0.69,
    limbSlenderness: 0.9,
    legLengthScale: 1.11,
    torsoLengthScale: 1.04,
    handScale: 1.08,
    jointExposure: 0.76,
  },
};

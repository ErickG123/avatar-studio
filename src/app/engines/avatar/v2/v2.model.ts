export type ModelingEngineVersion = 'v1' | 'v2';

export interface AnatomyDefinition {
  readonly heightMeters: number;
  readonly headWidth: number;
  readonly headHeight: number;
  readonly headDepth: number;
  readonly neckLength: number;
  readonly neckRadius: number;
  readonly shoulderWidth: number;
  readonly chestWidth: number;
  readonly chestDepth: number;
  readonly waistWidth: number;
  readonly waistDepth: number;
  readonly hipWidth: number;
  readonly hipDepth: number;
  readonly upperArmLength: number;
  readonly forearmLength: number;
  readonly thighLength: number;
  readonly shinLength: number;
  readonly hipY: number;
  readonly waistY: number;
  readonly chestY: number;
  readonly shoulderY: number;
  readonly collarY: number;
  readonly headY: number;
}

export const ZECA_ANATOMY_V2: AnatomyDefinition = {
  heightMeters: 1.82,
  headWidth: 0.37,
  headHeight: 0.505,
  headDepth: 0.335,
  neckLength: 0.11,
  neckRadius: 0.064,
  shoulderWidth: 0.48,
  chestWidth: 0.39,
  chestDepth: 0.25,
  waistWidth: 0.275,
  waistDepth: 0.2,
  hipWidth: 0.32,
  hipDepth: 0.23,
  upperArmLength: 0.31,
  forearmLength: 0.27,
  thighLength: 0.44,
  shinLength: 0.41,
  hipY: 0.91,
  waistY: 1.07,
  chestY: 1.29,
  shoulderY: 1.4,
  collarY: 1.46,
  headY: 1.66,
};

export interface ArmorStyleParameters {
  readonly chestCenter: 'plate' | 'circularCore';
  readonly chestStyle: 'contouredV' | 'classicInset';
  readonly collarStyle: 'layeredMetallic' | 'torusRing';
  readonly waistBandStyle: 'sleekPelvic' | 'classicBelt';
  readonly armorProfile?: 'anatomicalLoft' | 'ellipsoid';
}

export const ZECA_V1_ARMOR_PRESET: ArmorStyleParameters = {
  chestCenter: 'plate',
  chestStyle: 'contouredV',
  collarStyle: 'layeredMetallic',
  waistBandStyle: 'sleekPelvic',
  armorProfile: 'ellipsoid',
};

export const ZECA_ARMOR_PRESET: ArmorStyleParameters = {
  chestCenter: 'plate',
  chestStyle: 'contouredV',
  collarStyle: 'layeredMetallic',
  waistBandStyle: 'sleekPelvic',
  armorProfile: 'anatomicalLoft',
};

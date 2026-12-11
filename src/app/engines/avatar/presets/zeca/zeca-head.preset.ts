import type { FacialProportions } from '../../facial-proportions.model';

export type ZecaHeadProportions = Pick<
  FacialProportions,
  | 'headWidth'
  | 'headHeight'
  | 'headDepth'
  | 'foreheadHeight'
  | 'jawWidth'
  | 'jawDefinition'
  | 'chinLength'
  | 'cheekVolume'
  | 'cheekboneHeight'
  | 'eyeSocketDepth'
  | 'faceDepth'
>;

export const ZECA_HEAD_PRESET: ZecaHeadProportions = {
  headWidth: 0.395,
  headHeight: 0.535,
  headDepth: 0.345,
  foreheadHeight: 0.16,
  jawWidth: 0.288,
  jawDefinition: 0.62,
  chinLength: 0.088,
  cheekVolume: 0.032,
  cheekboneHeight: 0.018,
  eyeSocketDepth: 0.022,
  faceDepth: 0.044,
};

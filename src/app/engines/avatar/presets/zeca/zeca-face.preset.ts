import type { FacialWeights } from '../../facial-expression.model';
import type { FacialProportions } from '../../facial-proportions.model';
import { ZECA_HEAD_PRESET } from './zeca-head.preset';

export type ZecaFaceFeatures = Pick<
  FacialProportions,
  'eyeSpacing' | 'eyeSize' | 'noseWidth' | 'noseLength' | 'noseDepth' | 'noseHeight'
>;

export const ZECA_FACE_FEATURES: ZecaFaceFeatures = {
  eyeSpacing: 0.146,
  eyeSize: 0.9,
  noseWidth: 0.052,
  noseLength: 0.102,
  noseDepth: 0.058,
  noseHeight: 0.012,
};

export const ZECA_FACIAL_PROPORTIONS: FacialProportions = {
  ...ZECA_HEAD_PRESET,
  ...ZECA_FACE_FEATURES,
};

export const ZECA_DEFAULT_EXPRESSION: FacialWeights = {
  smile: 0.42,
  mouthSmileLeft: 0.18,
  mouthSmileRight: 0.28,
  browUp: 0.08,
};

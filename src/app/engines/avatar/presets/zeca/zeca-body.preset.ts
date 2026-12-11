export interface BodyProportions {
  readonly heightMeters: number;
  readonly shoulderWidthMeters: number;
  readonly headScale: number;
  readonly waistWidthRatio: number;
  readonly limbSlenderness: number;
  readonly legLengthScale?: number;
  readonly torsoLengthScale?: number;
  readonly handScale?: number;
  readonly jointExposure?: number;
}

export const ZECA_V1_BODY_PRESET: BodyProportions = {
  heightMeters: 1.8,
  shoulderWidthMeters: 0.51,
  headScale: 1.04,
  waistWidthRatio: 0.72,
  limbSlenderness: 0.92,
  legLengthScale: 1,
  torsoLengthScale: 1,
  handScale: 1,
  jointExposure: 1,
};

export const ZECA_BODY_PRESET: BodyProportions = {
  heightMeters: 1.82,
  shoulderWidthMeters: 0.52,
  headScale: 1.02,
  waistWidthRatio: 0.69,
  limbSlenderness: 0.9,
  legLengthScale: 1.11,
  torsoLengthScale: 1.04,
  handScale: 1.08,
  jointExposure: 0.76,
};

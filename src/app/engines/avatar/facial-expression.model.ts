export type FacialChannel =
  | 'blinkLeft'
  | 'blinkRight'
  | 'smile'
  | 'frown'
  | 'surprised'
  | 'browUp'
  | 'browDown'
  | 'jawOpen'
  | 'mouthOpen'
  | 'mouthPucker'
  | 'mouthFunnel'
  | 'mouthStretch'
  | 'mouthSmileLeft'
  | 'mouthSmileRight'
  | 'visemeAa'
  | 'visemeIh'
  | 'visemeOu'
  | 'visemeEe'
  | 'visemeOh';
export type FacialWeights = Readonly<Partial<Record<FacialChannel, number>>>;

export interface ExpressionLayer {
  readonly priority: number;
  readonly weights: FacialWeights;
}

export interface LookAtAngles {
  readonly yawRadians: number;
  readonly pitchRadians: number;
}

import type { BoneId, CoordinateConvention, CoordinateFrame, ExpressionId } from './avatar.model';

export interface ProviderBoneMapping {
  readonly providerId: string;
  readonly handedness?: 'left' | 'right' | 'bilateral';
  readonly coordinateConvention: CoordinateConvention;
  readonly sourceKeyType: 'landmark-index' | 'landmark-name';
  readonly sourceFrame: CoordinateFrame;
  readonly targetFrame: 'bone-local';
  readonly sourceToCanonical: Readonly<Record<string, BoneId>>;
  readonly omittedCanonicalBones: readonly BoneId[];
}

export interface ProviderExpressionMapping {
  readonly providerId: string;
  readonly sourceToCanonical: Readonly<Record<string, ExpressionId>>;
  readonly omittedCanonicalExpressions: readonly ExpressionId[];
}

import type { BoneId } from '../../engines/avatar/avatar.model';

export interface RigDebugPoint {
  readonly id: BoneId;
  readonly parentId: BoneId | null;
  readonly x: number;
  readonly y: number;
}

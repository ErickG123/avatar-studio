export type AvatarFileKind = 'glb' | 'vrm';
export interface ImportedAvatarInfo {
  readonly fileName: string;
  readonly kind: AvatarFileKind;
  readonly bytes: number;
  readonly meshCount: number;
  readonly boneCount: number;
  readonly hasMorphTargets: boolean;
  readonly hasVrmExtension: boolean;
  readonly omittedResources: readonly string[];
}
export interface ImportedAvatar {
  readonly info: ImportedAvatarInfo;
  readonly scene: Group;
  dispose(): void;
}
import type { Group } from 'three';

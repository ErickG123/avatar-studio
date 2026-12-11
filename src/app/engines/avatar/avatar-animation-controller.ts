import { Bone, Group, Quaternion } from 'three';
import type { BoneId, QuaternionValue } from './avatar.model';
import { applyFacialPose } from './facial-expressions';
import type { FusedAvatarMotion } from '../motion/motion-fusion.model';

export interface RigApplyDiagnostics {
  readonly updatedBones: number;
  readonly invalidRotations: number;
}

export interface BoneInspectionSnapshot {
  readonly id: BoneId;
  readonly name: string;
  readonly parentName: string;
  readonly position: readonly [number, number, number];
  readonly quaternion: QuaternionValue;
}

const isFiniteQuat = (q: QuaternionValue): boolean =>
  Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.z) && Number.isFinite(q.w);

/** Applies fused motion (bones + facial expressions + head) to the procedural mascot rig. */
export function applyFusedMotionToMascot(
  mascot: Group,
  motion: FusedAvatarMotion,
): RigApplyDiagnostics {
  let updatedBones = 0;
  let invalidRotations = 0;

  const boneMap = new Map<string, Group | Bone>();
  mascot.traverse((node) => {
    if ((node instanceof Group || node instanceof Bone) && node.name.startsWith('Bone | ')) {
      boneMap.set(node.name.slice(7), node);
    }
  });

  for (const [boneId, rot] of Object.entries(motion.boneRotations) as [BoneId, QuaternionValue][]) {
    if (!isFiniteQuat(rot)) {
      invalidRotations += 1;
      continue;
    }
    const group = boneMap.get(boneId);
    if (!group) continue;
    const q = new Quaternion(rot.x, rot.y, rot.z, rot.w).normalize();
    group.quaternion.copy(q);
    updatedBones += 1;
  }

  const head = mascot.getObjectByName('Head module');
  if (head instanceof Group) {
    applyFacialPose(head, motion.facialWeights, motion.lookAt, motion.headRotation);
  }

  return { updatedBones, invalidRotations };
}

/** Resets all Bone | * groups and Skeleton bones on the mascot back to identity rest pose. */
export function resetMascotBones(mascot: Group): void {
  mascot.traverse((node) => {
    if ((node instanceof Group || node instanceof Bone) && node.name.startsWith('Bone | ')) {
      node.quaternion.identity();
    }
  });
}

/** Reads live transform state of a canonical bone for Motion Diagnostics. */
export function inspectMascotBone(
  mascot: Group,
  boneId: BoneId,
): BoneInspectionSnapshot | undefined {
  const group = mascot.getObjectByName(`Bone | ${boneId}`);
  if (!(group instanceof Group || group instanceof Bone)) return undefined;
  return {
    id: boneId,
    name: group.name,
    parentName: group.parent?.name ?? 'root',
    position: [group.position.x, group.position.y, group.position.z],
    quaternion: {
      x: group.quaternion.x,
      y: group.quaternion.y,
      z: group.quaternion.z,
      w: group.quaternion.w,
    },
  };
}

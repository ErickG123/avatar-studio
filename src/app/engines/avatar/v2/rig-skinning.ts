import { Bone, Float32BufferAttribute, Skeleton, Uint16BufferAttribute, Vector3 } from 'three';
import type { BufferGeometry } from 'three';
import type { BoneId } from '../avatar.model';
import type { AnatomyDefinition } from './v2.model';

export interface V2Rig {
  readonly skeleton: Skeleton;
  readonly rootBone: Bone;
  readonly boneById: ReadonlyMap<BoneId, Bone>;
  readonly indexById: ReadonlyMap<BoneId, number>;
}

/** Creates a Three.js Skeleton with Bone | <id> naming directly from AnatomyDefinition. */
export function createV2Rig(anatomy: AnatomyDefinition): V2Rig {
  const bones: Bone[] = [];
  const boneById = new Map<BoneId, Bone>();
  const indexById = new Map<BoneId, number>();

  const add = (id: BoneId, parentId: BoneId | null, x: number, y: number, z = 0): Bone => {
    const b = new Bone();
    b.name = `Bone | ${id}`;
    b.position.set(x, y, z);
    if (parentId) {
      const parent = boneById.get(parentId);
      if (parent) parent.add(b);
    }
    indexById.set(id, bones.length);
    boneById.set(id, b);
    bones.push(b);
    return b;
  };

  const hips = add('hips', null, 0, anatomy.hipY, 0);
  add('spine', 'hips', 0, anatomy.waistY - anatomy.hipY, 0);
  add('chest', 'spine', 0, anatomy.chestY - anatomy.waistY, 0);
  add('neck', 'chest', 0, anatomy.collarY - anatomy.chestY, 0);
  add('head', 'neck', 0, anatomy.headY - anatomy.collarY, 0);

  const shoulderX = anatomy.shoulderWidth * 0.42;
  const shoulderOffsetY = anatomy.shoulderY - anatomy.chestY;
  add('clavicleLeft', 'chest', -shoulderX * 0.45, shoulderOffsetY, 0);
  add('upperArmLeft', 'clavicleLeft', -shoulderX * 0.55, 0, 0);
  add('lowerArmLeft', 'upperArmLeft', 0, -anatomy.upperArmLength, 0);
  add('handLeft', 'lowerArmLeft', 0, -anatomy.forearmLength, 0);

  add('clavicleRight', 'chest', shoulderX * 0.45, shoulderOffsetY, 0);
  add('upperArmRight', 'clavicleRight', shoulderX * 0.55, 0, 0);
  add('lowerArmRight', 'upperArmRight', 0, -anatomy.upperArmLength, 0);
  add('handRight', 'lowerArmRight', 0, -anatomy.forearmLength, 0);

  const hipX = anatomy.hipWidth * 0.34;
  add('thighLeft', 'hips', -hipX, -0.02, 0);
  add('shinLeft', 'thighLeft', 0, -anatomy.thighLength, 0);
  add('footLeft', 'shinLeft', 0, -anatomy.shinLength, 0);

  add('thighRight', 'hips', hipX, -0.02, 0);
  add('shinRight', 'thighRight', 0, -anatomy.thighLength, 0);
  add('footRight', 'shinRight', 0, -anatomy.shinLength, 0);

  hips.updateMatrixWorld(true);
  const skeleton = new Skeleton(bones);
  return { skeleton, rootBone: hips, boneById, indexById };
}

export type SkinRegion = 'auto' | 'torso' | 'armLeft' | 'armRight' | 'legLeft' | 'legRight';

/** Assigns smooth, normalized 4-bone skinIndex and skinWeight attributes to a geometry in world rest space. */
export function computeSmoothSkinWeights(
  geometry: BufferGeometry,
  rig: V2Rig,
  anatomy: AnatomyDefinition,
  region: SkinRegion = 'auto',
): void {
  const pos = geometry.getAttribute('position');
  const count = pos.count;
  const skinIndices = new Uint16Array(count * 4);
  const skinWeights = new Float32Array(count * 4);

  const worldPos = new Map<BoneId, Vector3>();
  rig.rootBone.updateMatrixWorld(true);
  for (const [id, bone] of rig.boneById.entries()) {
    worldPos.set(id, bone.getWorldPosition(new Vector3()));
  }

  const getIdx = (id: BoneId): number => rig.indexById.get(id) ?? 0;
  const p = new Vector3();

  for (let i = 0; i < count; i += 1) {
    p.set(pos.getX(i), pos.getY(i), pos.getZ(i));
    let b0 = getIdx('hips');
    let b1 = getIdx('spine');
    let w0 = 1;
    let w1 = 0;

    const absX = Math.abs(p.x);
    const isRight = region === 'armRight' || region === 'legRight' ? true : region === 'armLeft' || region === 'legLeft' ? false : p.x >= 0;
    const isLeg = region === 'legLeft' || region === 'legRight' || (region === 'auto' && p.y < anatomy.hipY - 0.04 && absX > 0.03);
    const isArm = region === 'armLeft' || region === 'armRight' || (region === 'auto' && absX > anatomy.chestWidth * 0.52 && p.y > anatomy.hipY);

    if (isLeg) {
      // Legs
      const thighId: BoneId = isRight ? 'thighRight' : 'thighLeft';
      const shinId: BoneId = isRight ? 'shinRight' : 'shinLeft';
      const footId: BoneId = isRight ? 'footRight' : 'footLeft';
      const kneeY = anatomy.hipY - 0.02 - anatomy.thighLength;
      const ankleY = kneeY - anatomy.shinLength;

      if (p.y > kneeY + 0.04) {
        b0 = getIdx(thighId);
        const hipBlend = Math.max(0, Math.min(1, (p.y - (anatomy.hipY - 0.14)) / 0.12));
        b1 = getIdx('hips');
        w0 = 1 - hipBlend * 0.45;
        w1 = hipBlend * 0.45;
      } else if (p.y >= kneeY - 0.04) {
        b0 = getIdx(thighId);
        b1 = getIdx(shinId);
        const t = (kneeY + 0.04 - p.y) / 0.08;
        w0 = 1 - t;
        w1 = t;
      } else if (p.y > ankleY + 0.03) {
        b0 = getIdx(shinId);
      } else {
        b0 = getIdx(footId);
        b1 = getIdx(shinId);
        w0 = 0.8;
        w1 = 0.2;
      }
    } else if (isArm) {
      // Arms
      const upperId: BoneId = isRight ? 'upperArmRight' : 'upperArmLeft';
      const lowerId: BoneId = isRight ? 'lowerArmRight' : 'lowerArmLeft';
      const elbowY = anatomy.shoulderY - anatomy.upperArmLength;
      if (p.y > anatomy.shoulderY - 0.03) {
        b0 = getIdx(upperId);
        b1 = getIdx('chest');
        w0 = 0.85;
        w1 = 0.15;
      } else if (p.y >= elbowY + 0.03) {
        b0 = getIdx(upperId);
      } else if (p.y >= elbowY - 0.03) {
        b0 = getIdx(upperId);
        b1 = getIdx(lowerId);
        const t = (elbowY + 0.03 - p.y) / 0.06;
        w0 = 1 - t;
        w1 = t;
      } else {
        b0 = getIdx(lowerId);
      }
    } else {
      // Torso & Neck
      if (p.y < anatomy.waistY) {
        b0 = getIdx('hips');
        b1 = getIdx('spine');
        const t = Math.max(0, Math.min(1, (p.y - anatomy.hipY) / (anatomy.waistY - anatomy.hipY)));
        w0 = 1 - t;
        w1 = t;
      } else if (p.y < anatomy.chestY) {
        b0 = getIdx('spine');
        b1 = getIdx('chest');
        const t = (p.y - anatomy.waistY) / (anatomy.chestY - anatomy.waistY);
        w0 = 1 - t;
        w1 = t;
      } else if (p.y < anatomy.collarY) {
        b0 = getIdx('chest');
        b1 = getIdx('neck');
        const t = Math.max(0, Math.min(1, (p.y - anatomy.chestY) / (anatomy.collarY - anatomy.chestY)));
        w0 = 1 - t * 0.35;
        w1 = t * 0.35;
      } else {
        b0 = getIdx('neck');
        b1 = getIdx('head');
        w0 = 0.7;
        w1 = 0.3;
      }
    }

    const sum = w0 + w1 || 1;
    skinIndices[i * 4] = b0;
    skinIndices[i * 4 + 1] = b1;
    skinWeights[i * 4] = w0 / sum;
    skinWeights[i * 4 + 1] = w1 / sum;
  }

  geometry.setAttribute('skinIndex', new Uint16BufferAttribute(skinIndices, 4));
  geometry.setAttribute('skinWeight', new Float32BufferAttribute(skinWeights, 4));
}

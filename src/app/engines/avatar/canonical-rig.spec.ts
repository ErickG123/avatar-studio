import { describe, expect, it } from 'vitest';
import { createCanonicalRig, createNeutralPose, mirrorBoneId, validateRig } from './canonical-rig';
import type { AvatarRig } from './avatar.model';
import { MEDIAPIPE_HAND_MAPPINGS } from './provider-mappings';
import { MEDIAPIPE_FACE_EXPRESSION_MAPPING, PROVIDER_BONE_MAPPINGS } from './provider-mappings';

describe('canonical humanoid rig', () => {
  const rig = createCanonicalRig();

  it('has a unique, acyclic hierarchy with finite neutral transforms', () => {
    expect(validateRig(rig)).toEqual([]);
    const ids = rig.bones.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(
      Object.values(createNeutralPose(rig)).every((pose) =>
        [...Object.values(pose.position), ...Object.values(pose.rotation)].every(Number.isFinite),
      ),
    ).toBe(true);
    const idsSet = new Set(ids);
    for (const mapping of PROVIDER_BONE_MAPPINGS) {
      expect(Object.values(mapping.sourceToCanonical).every((id) => idsSet.has(id))).toBe(true);
      expect(mapping.omittedCanonicalBones.every((id) => idsSet.has(id))).toBe(true);
    }
  });

  it('maps left and right bones symmetrically', () => {
    expect(mirrorBoneId('upperArmLeft')).toBe('upperArmRight');
    expect(mirrorBoneId('handRight')).toBe('handLeft');
    expect(mirrorBoneId('root')).toBe('root');
    for (const { id } of rig.bones) expect(mirrorBoneId(mirrorBoneId(id))).toBe(id);
  });

  it('maps tracking hands according to reported handedness', () => {
    expect(
      MEDIAPIPE_HAND_MAPPINGS.find(({ handedness }) => handedness === 'left')?.sourceToCanonical[
        '0'
      ],
    ).toBe('handLeft');
    expect(
      MEDIAPIPE_HAND_MAPPINGS.find(({ handedness }) => handedness === 'right')?.sourceToCanonical[
        '0'
      ],
    ).toBe('handRight');
    expect(
      MEDIAPIPE_HAND_MAPPINGS.find(({ handedness }) => handedness === 'left')?.sourceToCanonical[
        '1'
      ],
    ).toBe('thumbMetacarpalLeft');
    expect(MEDIAPIPE_FACE_EXPRESSION_MAPPING.sourceToCanonical['eyeBlinkLeft']).toBe('blinkLeft');
  });

  it('rejects duplicate ids, cycles and non-finite values', () => {
    const broken: AvatarRig = {
      ...rig,
      bones: [
        {
          ...rig.bones[0],
          parentId: 'root',
          restPose: { ...rig.bones[0].restPose, position: { x: Number.NaN, y: 0, z: 0 } },
        },
        rig.bones[0],
        ...rig.bones.slice(2),
      ],
    };
    expect(validateRig(broken).join(' ')).toMatch(/Duplicate bone id/);
    expect(validateRig(broken).join(' ')).toMatch(/Parent cycle/);
    expect(validateRig(broken).join(' ')).toMatch(/Non-finite/);
  });

  it('rejects bones whose parent is not present in the rig', () => {
    const missingParent = { ...rig, bones: rig.bones.filter(({ id }) => id !== 'spine') };
    expect(validateRig(missingParent).join(' ')).toContain('Missing parent spine');
  });
});

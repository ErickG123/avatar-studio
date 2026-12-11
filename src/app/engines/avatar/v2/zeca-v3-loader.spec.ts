import { describe, expect, it } from 'vitest';
import { Bone, BufferGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { applyFacialPoseToZecaV3, prepareZecaV3Root } from '../zeca-v3-loader';

describe('zeca-v3-loader', () => {
  it('prepares GLB root with Head module marker and applies morph targets', () => {
    const scene = new Group();
    const headBone = new Bone();
    headBone.name = 'Bone | head';
    scene.add(headBone);

    const mesh = new Mesh(new BufferGeometry(), new MeshStandardMaterial());
    mesh.name = 'GEO-body_male_stylized';
    mesh.morphTargetDictionary = {
      blinkLeft: 0,
      jawOpen: 1,
      mouthSmileLeft: 2,
    };
    mesh.morphTargetInfluences = [0, 0, 0];
    scene.add(mesh);

    const root = prepareZecaV3Root(scene);
    expect(root.name).toBe('Zeca V3 (Hybrid GLB)');
    expect(root.userData['avatarVersion']).toBe('zeca-v3');
    expect(root.getObjectByName('Head module')).toBeDefined();
    expect(mesh.userData['selectable']).toBe(true);

    applyFacialPoseToZecaV3(root, {
      blinkLeft: 0.75,
      jawOpen: 0.4,
      mouthSmileLeft: 1.5,
    });

    expect(mesh.morphTargetInfluences[0]).toBe(0.75);
    expect(mesh.morphTargetInfluences[1]).toBe(0.4);
    expect(mesh.morphTargetInfluences[2]).toBe(1);
  });
});

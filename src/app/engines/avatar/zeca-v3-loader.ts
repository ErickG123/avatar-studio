import { Group, Mesh, type Object3D } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export type ZecaV3MorphName =
  | 'blinkLeft'
  | 'blinkRight'
  | 'jawOpen'
  | 'mouthSmileLeft'
  | 'mouthSmileRight'
  | 'browInnerUp';

export type ZecaV3FacialPose = Partial<Record<ZecaV3MorphName, number>>;

export function prepareZecaV3Root(gltfScene: Group): Group {
  const root = new Group();
  root.name = 'Zeca V3 (Hybrid GLB)';
  root.userData['avatarVersion'] = 'zeca-v3';
  root.add(gltfScene);

  const morphMeshes: Mesh[] = [];
  let headBone: Object3D | null = null;

  gltfScene.traverse((obj) => {
    if (obj.name === 'Bone | head') {
      headBone = obj;
    }
    if (obj instanceof Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      obj.userData['selectable'] = true;
      if (obj.morphTargetDictionary && obj.morphTargetInfluences) {
        morphMeshes.push(obj);
      }
    }
  });

  if (headBone && !gltfScene.getObjectByName('Head module')) {
    const headMarker = new Group();
    headMarker.name = 'Head module';
    (headBone as Object3D).add(headMarker);
  }

  root.userData['morphTargetsMeshes'] = morphMeshes;
  return root;
}

export function applyFacialPoseToZecaV3(mascot: Group, pose: ZecaV3FacialPose): void {
  const meshes = mascot.userData['morphTargetsMeshes'];
  if (!Array.isArray(meshes)) return;

  const entries = Object.entries(pose) as [ZecaV3MorphName, number | undefined][];
  for (const mesh of meshes) {
    if (!(mesh instanceof Mesh)) continue;
    const dict = mesh.morphTargetDictionary;
    const influences = mesh.morphTargetInfluences;
    if (!dict || !influences) continue;

    for (const [key, value] of entries) {
      if (value === undefined) continue;
      const index = dict[key];
      if (index !== undefined && index >= 0 && index < influences.length) {
        influences[index] = Math.max(0, Math.min(1, value));
      }
    }
  }
}

export async function loadZecaV3Mascot(
  assetUrl = 'assets/avatars/zeca/v3/zeca-v3.glb'
): Promise<Group> {
  const loader = new GLTFLoader();
  const gltf = await loader.loadAsync(assetUrl);
  return prepareZecaV3Root(gltf.scene);
}

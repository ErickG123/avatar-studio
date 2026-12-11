import { Mesh, SkinnedMesh, Texture } from 'three';
import type { Group, Material, BufferGeometry } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { VRMLoaderPlugin } from '@pixiv/three-vrm';
import type { ImportedAvatar, AvatarFileKind, ImportedAvatarInfo } from './avatar-io.model';

export const MAX_AVATAR_FILE_BYTES = 100 * 1024 * 1024;

function inspectGlb(buffer: ArrayBuffer): void {
  const view = new DataView(buffer);
  if (
    buffer.byteLength < 20 ||
    view.getUint32(0, true) !== 0x46546c67 ||
    view.getUint32(4, true) !== 2
  )
    throw new TypeError('File is not a valid glTF 2.0 binary container.');
  const jsonLength = view.getUint32(12, true);
  const jsonType = view.getUint32(16, true);
  if (jsonType !== 0x4e4f534a || jsonLength > buffer.byteLength - 20)
    throw new TypeError('GLB JSON chunk is malformed.');
  const json = JSON.parse(
    new TextDecoder().decode(new Uint8Array(buffer, 20, jsonLength)),
  ) as unknown;
  if (!json || typeof json !== 'object') throw new TypeError('GLB document is malformed.');
  const document = json as { buffers?: unknown; images?: unknown };
  for (const entry of [
    ...(Array.isArray(document.buffers) ? document.buffers : []),
    ...(Array.isArray(document.images) ? document.images : []),
  ]) {
    if (
      entry &&
      typeof entry === 'object' &&
      'uri' in entry &&
      typeof entry.uri === 'string' &&
      !entry.uri.startsWith('data:')
    ) {
      throw new TypeError(
        'GLB contains an external resource URI. External files are never fetched automatically.',
      );
    }
  }
}

function disposeScene(root: Group): void {
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  const textures = new Set<Texture>();
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    geometries.add(node.geometry);
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      materials.add(material);
      for (const value of Object.values(material))
        if (value instanceof Texture) textures.add(value);
    }
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  textures.forEach((texture) => texture.dispose());
}

export async function importAvatarFile(file: File): Promise<ImportedAvatar> {
  if (file.size === 0 || file.size > MAX_AVATAR_FILE_BYTES)
    throw new RangeError('Avatar file must be between 1 byte and 100 MB.');
  const extension = file.name.toLowerCase().split('.').pop();
  if (extension !== 'glb' && extension !== 'vrm')
    throw new TypeError(
      'Choose a binary .glb or .vrm file. Separate .gltf packages are not accepted.',
    );
  const kind: AvatarFileKind = extension;
  const buffer = await file.arrayBuffer();
  inspectGlb(buffer);
  const loader = new GLTFLoader();
  loader.register((parser) => new VRMLoaderPlugin(parser));
  const gltf = await loader.parseAsync(buffer, '');
  const scene = gltf.scene;
  let meshCount = 0;
  let boneCount = 0;
  let hasMorphTargets = false;
  scene.traverse((node) => {
    if (node instanceof Mesh) {
      meshCount++;
      hasMorphTargets ||= Boolean(node.morphTargetInfluences?.length);
      if (node instanceof SkinnedMesh) boneCount = Math.max(boneCount, node.skeleton.bones.length);
    }
  });
  const vrm = gltf.userData['vrm'];
  const info: ImportedAvatarInfo = {
    fileName: file.name,
    kind,
    bytes: file.size,
    meshCount,
    boneCount,
    hasMorphTargets,
    hasVrmExtension: Boolean(vrm),
    omittedResources: [],
  };
  return { info, scene, dispose: () => disposeScene(scene) };
}

export async function exportSceneToGlb(root: Group): Promise<ArrayBuffer> {
  const exporter = new GLTFExporter();
  const result = await exporter.parseAsync(root, { binary: true, onlyVisible: true, trs: false });
  if (!(result instanceof ArrayBuffer))
    throw new TypeError('GLB exporter did not return binary data.');
  return result;
}

const visionFiles = new Set([
  'hand_landmarker.task',
  'face_landmarker.task',
  'pose_landmarker_lite.task',
  'vision_wasm_internal.js',
  'vision_wasm_internal.wasm',
  'vision_wasm_module_internal.js',
  'vision_wasm_module_internal.wasm',
]);

export function resolveVisionAssetUrl(baseUri: string, file: string): URL {
  if (!visionFiles.has(file)) throw new Error(`Unknown vision asset: ${file}`);
  return new URL(`assets/vision/${file}`, baseUri);
}

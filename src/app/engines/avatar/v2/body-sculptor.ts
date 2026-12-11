import { SkinnedMesh } from 'three';
import type { Material } from 'three';
import { createLoftedBodyGeometry, type LoftStation } from '../mascot/anatomical-loft-generator';
import { subdivideLoop } from './subdivision';
import { computeSmoothSkinWeights, type SkinRegion, type V2Rig } from './rig-skinning';
import type { AnatomyDefinition } from './v2.model';

/** Builds the continuous, Loop-subdivided, skeletal SkinnedMesh for Zeca's torso & limbs. */
export function buildV2BodySkinnedMeshes(
  anatomy: AnatomyDefinition,
  rig: V2Rig,
  materials: { readonly white: Material; readonly blue: Material },
): readonly SkinnedMesh[] {
  const meshes: SkinnedMesh[] = [];
  const makeSkinned = (
    name: string,
    geo: ReturnType<typeof createLoftedBodyGeometry>,
    mat: Material,
    region: SkinRegion,
  ): SkinnedMesh => {
    const smooth = subdivideLoop(geo, 1);
    geo.dispose();
    computeSmoothSkinWeights(smooth, rig, anatomy, region);
    const mesh = new SkinnedMesh(smooth, mat);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.add(rig.rootBone);
    mesh.bind(rig.skeleton);
    return mesh;
  };

  // 1. Continuous Pelvis -> Waist -> Chest -> Neck base (white ceramic base suit)
  const torsoStations: readonly LoftStation[] = [
    { y: anatomy.hipY - 0.04, rx: anatomy.hipWidth * 0.44, rz: anatomy.hipDepth * 0.45, cz: 0.004 },
    { y: anatomy.hipY + 0.05, rx: anatomy.hipWidth * 0.48, rz: anatomy.hipDepth * 0.48, cz: 0.006, frontFlat: 0.14 },
    { y: anatomy.waistY, rx: anatomy.waistWidth * 0.48, rz: anatomy.waistDepth * 0.48, cz: 0.008, frontFlat: 0.18 },
    { y: anatomy.chestY, rx: anatomy.chestWidth * 0.5, rz: anatomy.chestDepth * 0.5, cz: 0.01, frontFlat: 0.22 },
    { y: anatomy.shoulderY, rx: anatomy.chestWidth * 0.46, rz: anatomy.chestDepth * 0.46, cz: 0.004 },
    { y: anatomy.collarY, rx: anatomy.neckRadius * 1.38, rz: anatomy.neckRadius * 1.32, cz: 0 },
  ];
  const torsoMesh = makeSkinned(
    'V2 | anatomical torso',
    createLoftedBodyGeometry(torsoStations, 22, 16),
    materials.white,
    'torso',
  );
  meshes.push(torsoMesh);

  // Helper to attach remaining skinned meshes to the shared skeleton without re-parenting rootBone
  const bindExtra = (
    name: string,
    geo: ReturnType<typeof createLoftedBodyGeometry>,
    mat: Material,
    region: SkinRegion,
  ): SkinnedMesh => {
    const smooth = subdivideLoop(geo, 1);
    geo.dispose();
    computeSmoothSkinWeights(smooth, rig, anatomy, region);
    const mesh = new SkinnedMesh(smooth, mat);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.bind(rig.skeleton);
    return mesh;
  };

  // 2. Continuous Left & Right Arms (Deltoid -> Upper Arm -> Elbow -> Forearm -> Wrist)
  for (const side of [-1, 1] as const) {
    const cx = side * anatomy.shoulderWidth * 0.42;
    const elbowY = anatomy.shoulderY - anatomy.upperArmLength;
    const wristY = elbowY - anatomy.forearmLength;
    const armStations: readonly LoftStation[] = [
      { y: wristY, rx: 0.038, rz: 0.038, cx: cx + side * 0.012, cz: 0.004 },
      { y: elbowY - 0.1, rx: 0.048, rz: 0.05, cx: cx + side * 0.012, cz: 0.005 },
      { y: elbowY, rx: 0.044, rz: 0.046, cx: cx + side * 0.01, cz: 0.002 },
      { y: anatomy.shoulderY - 0.14, rx: 0.056, rz: 0.058, cx: cx + side * 0.006, cz: 0.004 },
      { y: anatomy.shoulderY - 0.02, rx: 0.072, rz: 0.07, cx, cz: 0.005 },
      { y: anatomy.shoulderY + 0.045, rx: 0.052, rz: 0.052, cx: cx - side * 0.015 },
    ];
    meshes.push(
      bindExtra(
        `V2 | arm ${side}`,
        createLoftedBodyGeometry(armStations, 18, 16),
        materials.white,
        side < 0 ? 'armLeft' : 'armRight',
      ),
    );
  }

  // 3. Continuous Left & Right Legs (Ankle -> Calf -> Knee -> Thigh -> Hip socket)
  for (const side of [-1, 1] as const) {
    const cx = side * anatomy.hipWidth * 0.34;
    const kneeY = anatomy.hipY - 0.02 - anatomy.thighLength;
    const ankleY = kneeY - anatomy.shinLength;
    const legStations: readonly LoftStation[] = [
      { y: ankleY, rx: 0.044, rz: 0.048, cx },
      { y: ankleY + 0.14, rx: 0.056, rz: 0.062, cx, cz: -0.006 },
      { y: kneeY + 0.14, rx: 0.068, rz: 0.074, cx, cz: -0.008 },
      { y: kneeY, rx: 0.058, rz: 0.06, cx, cz: 0.002 },
      { y: kneeY + 0.22, rx: 0.08, rz: 0.082, cx, cz: 0.004 },
      { y: anatomy.hipY - 0.02, rx: 0.084, rz: 0.085, cx },
    ];
    meshes.push(
      bindExtra(
        `V2 | leg ${side}`,
        createLoftedBodyGeometry(legStations, 18, 16),
        materials.white,
        side < 0 ? 'legLeft' : 'legRight',
      ),
    );
  }

  return meshes;
}

import { Group, Mesh, SkinnedMesh, TorusGeometry, Vector3 } from 'three';
import {
  createContouredArmorShellGeometry,
  createLoftedBodyGeometry,
  type LoftStation,
} from '../mascot/anatomical-loft-generator';
import { addEllipsoid, addSegment } from '../mascot/mascot-geometry';
import type { MascotMaterials } from '../mascot/mascot-materials';
import { computeSmoothSkinWeights, type V2Rig } from './rig-skinning';
import { subdivideLoop } from './subdivision';
import type { AnatomyDefinition } from './v2.model';

function addV2Hand(
  wristBone: Group,
  side: number,
  materials: MascotMaterials,
): void {
  const hand = new Group();
  hand.name = `Bone | hand${side < 0 ? 'Left' : 'Right'}`;
  wristBone.add(hand);

  addEllipsoid(
    hand,
    `Hand ${side} | glove palm`,
    new Vector3(0, -0.044, 0),
    new Vector3(0.052, 0.068, 0.024),
    materials.armor,
  );
  addEllipsoid(
    hand,
    `Hand ${side} | blue cuff`,
    new Vector3(0, 0.02, 0),
    new Vector3(0.054, 0.018, 0.03),
    materials.blue,
  );

  const fingers = [
    { id: 'index', x: -0.035, length: 0.082 },
    { id: 'middle', x: -0.011, length: 0.094 },
    { id: 'ring', x: 0.013, length: 0.086 },
    { id: 'little', x: 0.035, length: 0.07 },
  ];
  for (const f of fingers) {
    const base = new Group();
    base.name = `Bone | ${f.id}Proximal${side < 0 ? 'Left' : 'Right'}`;
    base.position.set(f.x, -0.052, 0.01);
    hand.add(base);
    const pEnd = new Vector3(f.x * 0.08, -f.length * 0.52, 0.004);
    addSegment(base, `Hand ${side} | ${f.id} proximal`, new Vector3(), pEnd, 0.011, 0.01, materials.armor);

    const mid = new Group();
    mid.name = `Bone | ${f.id}Intermediate${side < 0 ? 'Left' : 'Right'}`;
    mid.position.copy(pEnd);
    base.add(mid);
    const mEnd = new Vector3(0, -f.length * 0.29, 0.002);
    addSegment(mid, `Hand ${side} | ${f.id} intermediate`, new Vector3(), mEnd, 0.0095, 0.009, materials.armor);

    const dist = new Group();
    dist.name = `Bone | ${f.id}Distal${side < 0 ? 'Left' : 'Right'}`;
    dist.position.copy(mEnd);
    mid.add(dist);
    const tip = new Vector3(0, -f.length * 0.19, 0.002);
    addSegment(dist, `Hand ${side} | ${f.id} distal`, new Vector3(), tip, 0.008, 0.0068, materials.armor);
    addEllipsoid(dist, `Hand ${side} | ${f.id} fingertip`, tip, new Vector3(0.007, 0.007, 0.007), materials.armor);
  }

  const thumb = new Group();
  thumb.name = `Bone | thumbMetacarpal${side < 0 ? 'Left' : 'Right'}`;
  thumb.position.set(side * 0.046, -0.014, 0.014);
  hand.add(thumb);
  const thumbProx = new Group();
  thumbProx.name = `Bone | thumbProximal${side < 0 ? 'Left' : 'Right'}`;
  thumb.add(thumbProx);
  const tTip = new Vector3(side * 0.04, -0.046, 0.008);
  addSegment(thumbProx, `Hand ${side} | thumb`, new Vector3(), tTip, 0.014, 0.012, materials.armor);
  const thumbDist = new Group();
  thumbDist.name = `Bone | thumbDistal${side < 0 ? 'Left' : 'Right'}`;
  thumbDist.position.copy(tTip);
  thumbProx.add(thumbDist);
  const tEnd = new Vector3(side * 0.022, -0.024, 0.002);
  addSegment(thumbDist, `Hand ${side} | thumb tip`, new Vector3(), tEnd, 0.0105, 0.0085, materials.armor);
  addEllipsoid(thumbDist, `Hand ${side} | thumb pad`, tEnd, new Vector3(0.0085, 0.0085, 0.0085), materials.armor);
}

/** Projects and binds contoured V2 armor shells, collar, pelvic band, hands, and boots onto the V2 rig. */
export function buildV2ConformedArmor(
  parent: Group,
  anatomy: AnatomyDefinition,
  rig: V2Rig,
  materials: MascotMaterials,
): void {
  const bindShell = (
    name: string,
    rawGeo: ReturnType<typeof createContouredArmorShellGeometry>,
    mat: MascotMaterials['blue'] | MascotMaterials['armor'],
  ): SkinnedMesh => {
    const smooth = subdivideLoop(rawGeo, 1);
    rawGeo.dispose();
    computeSmoothSkinWeights(smooth, rig, anatomy, 'torso');
    const mesh = new SkinnedMesh(smooth, mat);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.bind(rig.skeleton);
    return mesh;
  };

  const torsoGroup = new Group();
  torsoGroup.name = 'Torso module';
  parent.add(torsoGroup);

  // 1. Broad contoured blue metallic upper-chest V-plate conformed to torso surface
  const chestStations: readonly LoftStation[] = [
    { y: anatomy.chestY - 0.075, rx: anatomy.chestWidth * 0.44, rz: anatomy.chestDepth * 0.46, cz: 0.008 },
    { y: anatomy.chestY, rx: anatomy.chestWidth * 0.505, rz: anatomy.chestDepth * 0.505, cz: 0.01 },
    { y: anatomy.shoulderY - 0.01, rx: anatomy.chestWidth * 0.47, rz: anatomy.chestDepth * 0.465, cz: 0.005 },
    { y: anatomy.collarY - 0.02, rx: anatomy.neckRadius * 1.45, rz: anatomy.neckRadius * 1.38, cz: 0.002 },
  ];
  torsoGroup.add(
    bindShell(
      'Torso | sculpted cobalt chest plate',
      createContouredArmorShellGeometry(chestStations, Math.PI * 0.12, Math.PI * 0.88, 0.01, 20, 10),
      materials.blue,
    ),
  );

  // 2. Blue metallic pelvic shell + white front groin inlay conformed to hip anatomy
  const pelvisStations: readonly LoftStation[] = [
    { y: anatomy.hipY - 0.045, rx: anatomy.hipWidth * 0.445, rz: anatomy.hipDepth * 0.455, cz: 0.004 },
    { y: anatomy.hipY + 0.045, rx: anatomy.hipWidth * 0.485, rz: anatomy.hipDepth * 0.485, cz: 0.006 },
  ];
  torsoGroup.add(
    bindShell(
      'Torso | pelvic metallic shell',
      createContouredArmorShellGeometry(pelvisStations, -Math.PI * 0.15, Math.PI * 1.15, 0.008, 22, 8),
      materials.blue,
    ),
  );

  // 3. Collar rim & metallic cervical collar attached to neck bone
  const neckBone = rig.boneById.get('neck');
  if (neckBone) {
    const collarRim = new Mesh(new TorusGeometry(0.098, 0.018, 12, 40), materials.armor);
    collarRim.name = 'Torso | collar trim';
    collarRim.rotation.x = Math.PI / 2;
    collarRim.position.set(0, -0.01, 0.004);
    collarRim.castShadow = true;
    neckBone.add(collarRim);

    const collarStations: readonly LoftStation[] = [
      { y: -0.01, rx: 0.088, rz: 0.084, cz: 0 },
      { y: 0.055, rx: 0.076, rz: 0.074, cz: -0.003 },
    ];
    const collarGeo = createLoftedBodyGeometry(collarStations, 22, 8);
    const collarMesh = new Mesh(collarGeo, materials.blue);
    collarMesh.name = 'Torso | metallic cervical collar';
    collarMesh.castShadow = true;
    neckBone.add(collarMesh);
  }

  // Preserved back shell identifier
  const chestBone = rig.boneById.get('chest');
  if (chestBone) {
    addEllipsoid(
      chestBone,
      'Torso | back shell',
      new Vector3(0, 0.02, -0.082),
      new Vector3(0.145, 0.15, 0.055),
      materials.armorShade,
    );
  }

  // 4. Arm rings & articulated hands attached to lowerArm bones
  const armsGroup = new Group();
  armsGroup.name = 'Arms module';
  parent.add(armsGroup);

  for (const side of [-1, 1] as const) {
    const lr = side < 0 ? 'Left' : 'Right';
    const upperBone = rig.boneById.get(`upperArm${lr}`);
    const lowerBone = rig.boneById.get(`lowerArm${lr}`);
    if (upperBone) {
      const bicepRing = new Mesh(new TorusGeometry(0.059, 0.009, 10, 28), materials.blue);
      bicepRing.name = `Arm ${side} | shoulder blue inlay`;
      bicepRing.rotation.x = Math.PI / 2;
      bicepRing.position.set(side * 0.005, -0.14, 0.004);
      upperBone.add(bicepRing);
    }
    if (lowerBone) {
      const wristRing = new Mesh(new TorusGeometry(0.044, 0.009, 10, 28), materials.blue);
      wristRing.name = `Arm ${side} | wrist collar`;
      wristRing.rotation.x = Math.PI / 2;
      wristRing.position.set(side * 0.012, -anatomy.forearmLength + 0.01, 0.004);
      lowerBone.add(wristRing);

      const wristAnchor = new Group();
      wristAnchor.position.set(side * 0.012, -anatomy.forearmLength, 0.004);
      lowerBone.add(wristAnchor);
      addV2Hand(wristAnchor, side, materials);
    }
  }

  // 5. Knees, shin accents & boots attached to shin / foot bones
  const legsGroup = new Group();
  legsGroup.name = 'Legs module';
  parent.add(legsGroup);

  for (const side of [-1, 1] as const) {
    const lr = side < 0 ? 'Left' : 'Right';
    const shinBone = rig.boneById.get(`shin${lr}`);
    const footBone = rig.boneById.get(`foot${lr}`);
    if (shinBone) {
      addEllipsoid(
        shinBone,
        `Leg ${side} | knee plate`,
        new Vector3(0, 0.008, 0.044),
        new Vector3(0.056, 0.048, 0.022),
        materials.blue,
      );
      addEllipsoid(
        shinBone,
        `Leg ${side} | shin blue piping`,
        new Vector3(side * 0.036, -anatomy.shinLength * 0.45, 0.044),
        new Vector3(0.009, 0.11, 0.012),
        materials.blue,
      );
    }
    if (footBone) {
      addEllipsoid(
        footBone,
        `Leg ${side} | boot`,
        new Vector3(0, -0.028, 0.045),
        new Vector3(0.072, 0.056, 0.138),
        materials.deepBlue,
      );
      addEllipsoid(
        footBone,
        `Leg ${side} | boot blue accent`,
        new Vector3(0, 0.018, 0.048),
        new Vector3(0.046, 0.014, 0.09),
        materials.blue,
      );
      const toe = new Group();
      toe.name = `Bone | toe${lr}`;
      toe.position.set(0, -0.02, 0.14);
      footBone.add(toe);
      addEllipsoid(
        toe,
        `Leg ${side} | boot toe`,
        new Vector3(),
        new Vector3(0.068, 0.04, 0.075),
        materials.armor,
      );
    }
  }
}

import { Group, Mesh, TorusGeometry, Vector3 } from 'three';
import type { ArmorStyleParameters } from '../presets/zeca/zeca-armor.preset';
import { ZECA_ARMOR_PRESET } from '../presets/zeca/zeca-armor.preset';
import {
  createContouredArmorShellGeometry,
  createLoftedBodyGeometry,
  type LoftStation,
} from './anatomical-loft-generator';
import { addEllipsoid, addRoundedPlate } from './mascot-geometry';
import type { MascotMaterials } from './mascot-materials';

export function buildMascotTorso(
  parent: Group,
  materials: MascotMaterials,
  shoulderWidth: number,
  chestCenter: 'plate' | 'circularCore' = 'plate',
  armorStyle: ArmorStyleParameters = ZECA_ARMOR_PRESET,
  waistWidthRatio: number = 0.69,
  legLengthScale: number = 1.11,
  torsoLengthScale: number = 1.04,
): void {
  const torso = new Group();
  torso.name = 'Torso module';
  parent.add(torso);

  if (armorStyle.armorProfile === 'anatomicalLoft' && chestCenter !== 'circularCore') {
    const hipY = 0.845 * legLengthScale;
    const tScale = torsoLengthScale;
    const wHalf = shoulderWidth * 0.5 * waistWidthRatio;
    const cHalf = shoulderWidth * 0.43;

    // 1. Sleek blue metallic pelvic & hip loft (predominantly blue metallic with anatomical leg taper)
    const pelvisStations: readonly LoftStation[] = [
      { y: hipY - 0.085, rx: wHalf * 0.62, rz: 0.085, cz: 0.004 },
      { y: hipY - 0.025, rx: wHalf * 0.96, rz: 0.128, cz: 0.006, frontFlat: 0.15 },
      { y: hipY + 0.055 * tScale, rx: wHalf * 1.01, rz: 0.132, cz: 0.008, frontFlat: 0.2 },
      { y: hipY + 0.105 * tScale, rx: wHalf * 0.94, rz: 0.122, cz: 0.008 },
    ];
    const pelvisMesh = new Mesh(createLoftedBodyGeometry(pelvisStations, 28, 16), materials.blue);
    pelvisMesh.name = 'Torso | pelvic metallic shell';
    pelvisMesh.castShadow = true;
    pelvisMesh.receiveShadow = true;
    torso.add(pelvisMesh);

    // Integrated white front pelvic/groin inlay matching Zeca references
    const frontPelvisStations: readonly LoftStation[] = [
      { y: hipY - 0.055, rx: wHalf * 0.36, rz: 0.102, cz: 0.006 },
      { y: hipY + 0.015 * tScale, rx: wHalf * 0.68, rz: 0.13, cz: 0.009 },
      { y: hipY + 0.068 * tScale, rx: wHalf * 0.62, rz: 0.132, cz: 0.009 },
    ];
    const frontPelvisMesh = new Mesh(
      createContouredArmorShellGeometry(frontPelvisStations, Math.PI * 0.32, Math.PI * 0.68, 0.006, 16, 10),
      materials.armor,
    );
    frontPelvisMesh.name = 'Torso | pelvis shell';
    frontPelvisMesh.castShadow = true;
    torso.add(frontPelvisMesh);

    // 2. Continuous anatomical white ceramic abdomen -> chest loft
    const torsoStations: readonly LoftStation[] = [
      { y: hipY + 0.075 * tScale, rx: wHalf * 0.93, rz: 0.12, cz: 0.008, frontFlat: 0.15 },
      { y: hipY + 0.165 * tScale, rx: wHalf * 0.89, rz: 0.122, cz: 0.01, frontFlat: 0.18 },
      { y: hipY + 0.285 * tScale, rx: cHalf * 0.88, rz: 0.142, cz: 0.012, frontFlat: 0.22 },
      { y: hipY + 0.425 * tScale, rx: cHalf * 0.99, rz: 0.158, cz: 0.008, frontFlat: 0.24 },
      { y: hipY + 0.525 * tScale, rx: cHalf * 0.82, rz: 0.132, cz: 0.002 },
      { y: hipY + 0.565 * tScale, rx: 0.105, rz: 0.098, cz: 0 },
    ];
    const torsoMesh = new Mesh(createLoftedBodyGeometry(torsoStations, 32, 24), materials.armor);
    torsoMesh.name = 'Torso | anatomical white shell';
    torsoMesh.castShadow = true;
    torsoMesh.receiveShadow = true;
    torso.add(torsoMesh);

    // 3. Broad contoured blue metallic upper-chest armor wrapping over pectorals toward shoulders & collar
    const chestArmorStations: readonly LoftStation[] = [
      { y: hipY + 0.275 * tScale, rx: cHalf * 0.84, rz: 0.14, cz: 0.012 },
      { y: hipY + 0.345 * tScale, rx: cHalf * 0.94, rz: 0.152, cz: 0.012 },
      { y: hipY + 0.435 * tScale, rx: cHalf * 1.0, rz: 0.159, cz: 0.008 },
      { y: hipY + 0.515 * tScale, rx: cHalf * 0.84, rz: 0.134, cz: 0.004 },
    ];
    const chestPlate = new Mesh(
      createContouredArmorShellGeometry(chestArmorStations, Math.PI * 0.14, Math.PI * 0.86, 0.014, 24, 14),
      materials.blue,
    );
    chestPlate.name = 'Torso | sculpted cobalt chest plate';
    chestPlate.castShadow = true;
    chestPlate.receiveShadow = true;
    torso.add(chestPlate);

    // Subtle side waist blue seams integrated along the oblique curve
    for (const side of [-1, 1]) {
      addEllipsoid(
        torso,
        `Torso | side blue seam ${side}`,
        new Vector3(side * (wHalf * 0.88), hipY + 0.165 * tScale, 0.025),
        new Vector3(0.018, 0.105 * tScale, 0.042),
        materials.blue,
      );
    }

    // 4. Anatomical neck collar: raised white ceramic rim seated flush on chest + sleek blue metallic cervical collar
    const collarRim = new Mesh(new TorusGeometry(0.106, 0.02, 14, 48), materials.armor);
    collarRim.name = 'Torso | collar trim';
    collarRim.rotation.x = Math.PI / 2;
    collarRim.position.set(0, hipY + 0.528 * tScale, 0.003);
    collarRim.scale.set(1.04, 0.94, 1);
    collarRim.castShadow = true;
    torso.add(collarRim);

    const collarStations: readonly LoftStation[] = [
      { y: hipY + 0.545 * tScale, rx: 0.096, rz: 0.092, cz: 0 },
      { y: hipY + 0.585 * tScale, rx: 0.088, rz: 0.085, cz: -0.003 },
      { y: hipY + 0.625 * tScale, rx: 0.082, rz: 0.08, cz: -0.005 },
    ];
    const collarMesh = new Mesh(createLoftedBodyGeometry(collarStations, 28, 10), materials.blue);
    collarMesh.name = 'Torso | metallic cervical collar';
    collarMesh.castShadow = true;
    torso.add(collarMesh);

    // Subtle contoured back shell (preserving required mesh name for tests)
    addEllipsoid(
      torso,
      'Torso | back shell',
      new Vector3(0, hipY + 0.37 * tScale, -0.092),
      new Vector3(shoulderWidth * 0.34, 0.19 * tScale, 0.068),
      materials.armorShade,
    );
    return;
  }

  // Preserved V1 / Legacy ellipsoid torso path for side-by-side comparison
  const waistHalfWidth = shoulderWidth * 0.5 * waistWidthRatio;
  addEllipsoid(
    torso,
    'Torso | flexible waist',
    new Vector3(0, 0.99, 0),
    new Vector3(waistHalfWidth * 0.9, 0.15, 0.12),
    materials.armorShade,
  );
  addEllipsoid(
    torso,
    'Torso | abdomen armor',
    new Vector3(0, 1.075, 0.01),
    new Vector3(waistHalfWidth * 0.98, 0.195, 0.136),
    materials.armor,
  );
  addEllipsoid(
    torso,
    'Torso | chest volume',
    new Vector3(0, 1.265, 0.004),
    new Vector3(shoulderWidth * 0.43, 0.2, 0.158),
    materials.armor,
  );
  addRoundedPlate(
    torso,
    'Torso | sculpted chest shell',
    new Vector3(0, 1.26, 0.145),
    shoulderWidth * 0.82,
    0.38,
    0.035,
    materials.armor,
  );
  if (chestCenter === 'circularCore') {
    addRoundedPlate(
      torso,
      'Torso | cobalt chest inlay',
      new Vector3(0, 1.27, 0.179),
      0.262,
      0.29,
      0.018,
      materials.blue,
    );
    addEllipsoid(
      torso,
      'Torso | chest core bezel',
      new Vector3(0, 1.27, 0.219),
      new Vector3(0.105, 0.104, 0.036),
      materials.deepBlue,
    );
    addEllipsoid(
      torso,
      'Torso | luminous blue core',
      new Vector3(0, 1.27, 0.25),
      new Vector3(0.079, 0.079, 0.018),
      materials.brightBlue,
    );
  } else {
    addRoundedPlate(
      torso,
      'Torso | sculpted cobalt chest plate',
      new Vector3(0, 1.27, 0.18),
      0.265,
      0.29,
      0.027,
      materials.blue,
    );
    addRoundedPlate(
      torso,
      'Torso | chest plate inset',
      new Vector3(0, 1.27, 0.208),
      0.188,
      0.207,
      0.012,
      materials.brightBlue,
    );
  }
  addEllipsoid(
    torso,
    'Torso | collar',
    new Vector3(0, 1.425, 0),
    new Vector3(0.095, 0.068, 0.092),
    materials.blue,
  );
  addEllipsoid(
    torso,
    'Torso | collar trim',
    new Vector3(0, 1.405, 0.005),
    new Vector3(0.118, 0.024, 0.112),
    materials.armor,
  );
  addEllipsoid(
    torso,
    'Torso | belt',
    new Vector3(0, 0.915, 0),
    new Vector3(waistHalfWidth * 1.04, 0.072, 0.148),
    materials.blue,
  );
  addEllipsoid(
    torso,
    'Torso | pelvis shell',
    new Vector3(0, 0.835, 0.008),
    new Vector3(waistHalfWidth * 0.98, 0.115, 0.145),
    materials.armor,
  );
  addEllipsoid(
    torso,
    'Torso | back shell',
    new Vector3(0, 1.23, -0.092),
    new Vector3(shoulderWidth * 0.42, 0.24, 0.088),
    materials.armorShade,
  );
}

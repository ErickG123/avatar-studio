import { Group, Vector3 } from 'three';
import { addEllipsoid, addRoundedPlate } from './mascot-geometry';
import { Mesh, TorusGeometry } from 'three';
import type { MascotMaterials } from './mascot-materials';

export function buildMascotTorso(
  parent: Group,
  materials: MascotMaterials,
  shoulderWidth: number,
  chestCenter: 'plate' | 'circularCore' = 'plate',
): void {
  const torso = new Group();
  torso.name = 'Torso module';
  parent.add(torso);

  addEllipsoid(
    torso,
    'Torso | flexible waist',
    new Vector3(0, 0.98, 0),
    new Vector3(0.18, 0.2, 0.145),
    materials.navy,
  );
  addEllipsoid(
    torso,
    'Torso | abdomen armor',
    new Vector3(0, 1.065, 0.018),
    new Vector3(0.187, 0.18, 0.149),
    materials.armor,
  );
  addEllipsoid(
    torso,
    'Torso | chest volume',
    new Vector3(0, 1.28, 0),
    new Vector3(shoulderWidth * 0.45, 0.225, 0.172),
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
    new Vector3(0, 1.48, 0),
    new Vector3(0.112, 0.075, 0.106),
    materials.blue,
  );
  addEllipsoid(
    torso,
    'Torso | collar trim',
    new Vector3(0, 1.465, 0.006),
    new Vector3(0.124, 0.026, 0.112),
    materials.armorShade,
  );
  const collarRing = new Mesh(new TorusGeometry(0.112, 0.021, 10, 48), materials.blue);
  collarRing.name = 'Torso | metallic cervical collar';
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.set(0, 1.515, 0);
  collarRing.scale.set(1, 0.92, 1);
  collarRing.castShadow = true;
  torso.add(collarRing);

  for (const side of [-1, 1]) {
    addEllipsoid(
      torso,
      `Torso | pectoral panel ${side}`,
      new Vector3(side * shoulderWidth * 0.235, 1.315, 0.11),
      new Vector3(0.088, 0.115, 0.045),
      materials.armorShade,
    );
    addEllipsoid(
      torso,
      `Torso | side blue seam ${side}`,
      new Vector3(side * 0.19, 1.14, 0.073),
      new Vector3(0.025, 0.125, 0.025),
      materials.blue,
    );
  }
  addEllipsoid(
    torso,
    'Torso | belt',
    new Vector3(0, 0.91, 0),
    new Vector3(0.225, 0.09, 0.171),
    materials.blue,
  );
  addEllipsoid(
    torso,
    'Torso | belt center',
    new Vector3(0, 0.91, 0.145),
    new Vector3(0.073, 0.044, 0.029),
    materials.brightBlue,
  );
  addEllipsoid(
    torso,
    'Torso | pelvis shell',
    new Vector3(0, 0.82, 0),
    new Vector3(0.218, 0.13, 0.16),
    materials.armor,
  );
  addEllipsoid(
    torso,
    'Torso | back shell',
    new Vector3(0, 1.24, -0.105),
    new Vector3(0.255, 0.265, 0.093),
    materials.armorShade,
  );
}

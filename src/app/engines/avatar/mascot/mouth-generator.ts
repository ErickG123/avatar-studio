import { Vector3 } from 'three';
import type { Group } from 'three';
import type { MascotMaterials } from './mascot-materials';
import { addCurve, addEllipsoid } from './mascot-geometry';

export function buildMouth(head: Group, materials: MascotMaterials): void {
  const oral = addEllipsoid(
    head,
    'Mouth | oral cavity',
    new Vector3(0, -0.105, 0.143),
    new Vector3(0.04, 0.006, 0.006),
    materials.mouth,
  );
  oral.userData['baseScaleY'] = oral.scale.y;
  const teeth = addEllipsoid(
    head,
    'Mouth | upper teeth',
    new Vector3(0, -0.098, 0.152),
    new Vector3(0.027, 0.0022, 0.0025),
    materials.eyeWhite,
  );
  teeth.userData['baseScaleY'] = teeth.scale.y;
  const tongue = addEllipsoid(
    head,
    'Mouth | tongue',
    new Vector3(0, -0.118, 0.151),
    new Vector3(0.018, 0.005, 0.003),
    materials.skinShadow,
  );
  tongue.userData['baseScaleY'] = tongue.scale.y;
  addCurve(
    head,
    'Mouth | upper lip',
    [
      new Vector3(-0.05, -0.092, 0.145),
      new Vector3(-0.022, -0.088, 0.158),
      new Vector3(0, -0.094, 0.16),
      new Vector3(0.022, -0.088, 0.158),
      new Vector3(0.05, -0.092, 0.145),
    ],
    0.004,
    materials.skinShadow,
  );
  addCurve(
    head,
    'Mouth | lower lip',
    [
      new Vector3(-0.039, -0.113, 0.15),
      new Vector3(0, -0.122, 0.159),
      new Vector3(0.039, -0.113, 0.15),
    ],
    0.004,
    materials.skin,
  );
  for (const side of [-1, 1]) {
    const corner = addEllipsoid(
      head,
      `Mouth | corner ${side}`,
      new Vector3(side * 0.048, -0.09, 0.145),
      new Vector3(0.005, 0.004, 0.003),
      materials.mouth,
    );
    corner.userData['side'] = side;
  }
}

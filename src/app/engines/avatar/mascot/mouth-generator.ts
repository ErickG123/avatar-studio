import { Vector3 } from 'three';
import type { Group } from 'three';
import type { MascotMaterials } from './mascot-materials';
import { addCurve, addEllipsoid } from './mascot-geometry';

export function buildMouth(head: Group, materials: MascotMaterials): void {
  const oral = addEllipsoid(
    head,
    'Mouth | oral cavity',
    new Vector3(0, -0.104, 0.141),
    new Vector3(0.038, 0.004, 0.004),
    materials.mouth,
  );
  oral.userData['baseScaleX'] = oral.scale.x;
  oral.userData['baseScaleY'] = oral.scale.y;
  oral.visible = false;

  const teeth = addEllipsoid(
    head,
    'Mouth | upper teeth',
    new Vector3(0, -0.098, 0.149),
    new Vector3(0.026, 0.0022, 0.0025),
    materials.eyeWhite,
  );
  teeth.userData['baseScaleY'] = teeth.scale.y;
  teeth.visible = false;

  const tongue = addEllipsoid(
    head,
    'Mouth | tongue',
    new Vector3(0, -0.114, 0.148),
    new Vector3(0.018, 0.004, 0.003),
    materials.skinShadow,
  );
  tongue.userData['baseScaleY'] = tongue.scale.y;
  tongue.visible = false;

  // Confident, friendly, slightly asymmetric closed-lip smile
  addCurve(
    head,
    'Mouth | upper lip',
    [
      new Vector3(-0.046, -0.088, 0.149),
      new Vector3(-0.022, -0.094, 0.161),
      new Vector3(0, -0.096, 0.163),
      new Vector3(0.022, -0.093, 0.161),
      new Vector3(0.048, -0.085, 0.148),
    ],
    0.003,
    materials.mouth,
  );
  addCurve(
    head,
    'Mouth | lower lip',
    [
      new Vector3(-0.034, -0.104, 0.154),
      new Vector3(0, -0.111, 0.162),
      new Vector3(0.036, -0.102, 0.154),
    ],
    0.0036,
    materials.skinShadow,
  );
  for (const side of [-1, 1]) {
    const corner = addEllipsoid(
      head,
      `Mouth | corner ${side}`,
      new Vector3(side * 0.048, side > 0 ? -0.091 : -0.094, 0.147),
      new Vector3(0.0045, 0.0035, 0.003),
      materials.mouth,
    );
    corner.userData['side'] = side;
  }
}

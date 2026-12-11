import { Vector3 } from 'three';
import type { Group } from 'three';
import type { FacialProportions } from '../facial-proportions.model';
import type { MascotMaterials } from './mascot-materials';
import { addCurve } from './mascot-geometry';

export function buildNose(
  head: Group,
  materials: MascotMaterials,
  proportions: FacialProportions,
): void {
  for (const side of [-1, 1]) {
    addCurve(
      head,
      `Nose | nostril crease ${side}`,
      [
        new Vector3(side * proportions.noseWidth * 0.12, -0.056 + proportions.noseHeight, 0.198),
        new Vector3(side * proportions.noseWidth * 0.31, -0.06 + proportions.noseHeight, 0.194),
        new Vector3(side * proportions.noseWidth * 0.48, -0.053 + proportions.noseHeight, 0.19),
      ],
      0.0018,
      materials.skinShadow,
    );
  }
}

import { Vector3 } from 'three';
import type { Group } from 'three';
import type { FacialProportions } from '../facial-proportions.model';
import { faceSurfaceZ } from '../face-geometry-generator';
import type { MascotMaterials } from './mascot-materials';
import { addEllipsoid } from './mascot-geometry';

export function buildNose(
  head: Group,
  materials: MascotMaterials,
  proportions: FacialProportions,
): void {
  for (const side of [-1, 1]) {
    const nostrilX = side * proportions.noseWidth * 0.26;
    const yBase = -0.044 + proportions.noseHeight;
    const zBase = faceSurfaceZ(proportions, nostrilX, yBase);
    addEllipsoid(
      head,
      `Nose | nostril ${side}`,
      new Vector3(nostrilX, yBase - 0.004, zBase - 0.032),
      new Vector3(0.005, 0.0028, 0.0035),
      materials.skinShadow,
    );
  }
}

import { Vector3 } from 'three';
import type { Group } from 'three';
import type { MascotMaterials } from './mascot-materials';
import { addTaperedHairStrand } from './hair-strand-generator';
import type { FacialProportions } from '../facial-proportions.model';
import { DEFAULT_FACIAL_PROPORTIONS } from '../facial-proportions.model';
import { faceSurfaceZ } from '../face-geometry-generator';

export function buildEyebrows(
  head: Group,
  materials: MascotMaterials,
  proportions: FacialProportions = DEFAULT_FACIAL_PROPORTIONS,
): void {
  for (const side of [-1, 1]) {
    const innerX = side * 0.027;
    const midInnerX = side * 0.062;
    const peakX = side * 0.098;
    const outerX = side * 0.132;
    const brow = addTaperedHairStrand(
      head,
      `Brow | ${side}`,
      [
        new Vector3(innerX, 0.128, faceSurfaceZ(proportions, innerX, 0.128) + 0.018),
        new Vector3(midInnerX, 0.144, faceSurfaceZ(proportions, midInnerX, 0.144) + 0.019),
        new Vector3(peakX, 0.145, faceSurfaceZ(proportions, peakX, 0.145) + 0.019),
        new Vector3(outerX, 0.125, faceSurfaceZ(proportions, outerX, 0.125) + 0.017),
      ],
      0.0175,
      materials.hairLight,
    );
    brow.userData['side'] = side;
  }
}

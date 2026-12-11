import { Vector3 } from 'three';
import type { Group } from 'three';
import type { MascotMaterials } from './mascot-materials';
import { addTaperedHairStrand } from './hair-strand-generator';

export function buildEyebrows(head: Group, materials: MascotMaterials): void {
  for (const side of [-1, 1]) {
    const brow = addTaperedHairStrand(
      head,
      `Brow | ${side}`,
      [
        new Vector3(side * 0.14, 0.144, 0.138),
        new Vector3(side * 0.112, 0.168, 0.152),
        new Vector3(side * 0.072, 0.177, 0.156),
        new Vector3(side * 0.032, 0.16, 0.149),
      ],
      0.0075,
      materials.hairLight,
    );
    brow.userData['side'] = side;
  }
}

import { Shape, ExtrudeGeometry, Mesh } from 'three';
import type { Group } from 'three';
import type { MascotMaterials } from './mascot-materials';

export function buildEars(head: Group, materials: MascotMaterials): void {
  for (const side of [-1, 1]) {
    const outline = new Shape();
    outline.moveTo(0, -0.045);
    outline.quadraticCurveTo(-0.034, -0.045, -0.033, 0.006);
    outline.quadraticCurveTo(-0.032, 0.06, 0.008, 0.057);
    outline.quadraticCurveTo(0.042, 0.045, 0.032, -0.01);
    outline.quadraticCurveTo(0.025, -0.05, 0, -0.045);
    const ear = new Mesh(
      new ExtrudeGeometry(outline, {
        depth: 0.032,
        bevelEnabled: true,
        bevelSegments: 3,
        bevelSize: 0.009,
        bevelThickness: 0.008,
        curveSegments: 10,
      }),
      materials.skin,
    );
    ear.name = `Ear | shaped outer ${side}`;
    ear.position.set(side * 0.186, 0.008, -0.012);
    ear.scale.x = side;
    ear.castShadow = true;
    head.add(ear);
    const inner = new Mesh(
      new ExtrudeGeometry(outline, {
        depth: 0.008,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.005,
        bevelThickness: 0.003,
        curveSegments: 8,
      }),
      materials.skinShadow,
    );
    inner.name = `Ear | concha ${side}`;
    inner.position.set(side * 0.197, 0.008, 0.018);
    inner.scale.set(side * 0.58, 0.64, 1);
    head.add(inner);
    const lobeShape = new Shape();
    lobeShape.moveTo(-0.012, 0);
    lobeShape.quadraticCurveTo(-0.003, -0.022, 0.014, -0.006);
    lobeShape.quadraticCurveTo(0.016, 0.014, 0, 0.018);
    lobeShape.quadraticCurveTo(-0.013, 0.014, -0.012, 0);
    const lobe = new Mesh(
      new ExtrudeGeometry(lobeShape, {
        depth: 0.025,
        bevelEnabled: true,
        bevelSize: 0.004,
        bevelThickness: 0.004,
      }),
      materials.skin,
    );
    lobe.name = `Ear | lobe ${side}`;
    lobe.position.set(side * 0.194, -0.031, 0.005);
    head.add(lobe);
  }
}

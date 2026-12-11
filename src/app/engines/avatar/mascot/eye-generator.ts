import { Group, Vector3 } from 'three';
import type { MascotMaterials } from './mascot-materials';
import { addEllipsoid } from './mascot-geometry';
import type { FacialProportions } from '../facial-proportions.model';
import { faceSurfaceZ } from '../face-geometry-generator';

export function buildEyes(
  head: Group,
  materials: MascotMaterials,
  proportions: FacialProportions,
): void {
  for (const side of [-1, 1] as const) {
    const eye = new Group();
    eye.name = `Eye group ${side}`;
    const eyeX = side * proportions.eyeSpacing * 0.5;
    eye.position.set(eyeX, 0.067, faceSurfaceZ(proportions, eyeX, 0.067) + 0.006);
    eye.rotation.y = side * 0.2;
    eye.scale.setScalar(proportions.eyeSize);
    head.add(eye);
    addEllipsoid(
      eye,
      `Eye | sclera ${side}`,
      new Vector3(0, 0, 0),
      new Vector3(0.049, 0.059, 0.03),
      materials.eyeWhite,
    ).userData['baseScaleY'] = 0.059;
    addEllipsoid(
      eye,
      `Eye | iris ${side}`,
      new Vector3(0, -0.002, 0.026),
      new Vector3(0.029, 0.038, 0.009),
      materials.eyeBlue,
    ).userData['baseScaleY'] = 0.038;
    addEllipsoid(
      eye,
      `Eye | pupil ${side}`,
      new Vector3(0, -0.003, 0.033),
      new Vector3(0.013, 0.022, 0.005),
      materials.eyeDeep,
    ).userData['baseScaleY'] = 0.022;
    addEllipsoid(
      eye,
      `Eye | catchlight ${side}`,
      new Vector3(-0.01, 0.012, 0.038),
      new Vector3(0.007, 0.009, 0.003),
      materials.eyeWhite,
    ).userData['baseScaleY'] = 0.009;
    addEllipsoid(
      eye,
      `Eyelid | upper ${side}`,
      new Vector3(0, 0.043, 0.003),
      new Vector3(0.053, 0.019, 0.025),
      materials.skin,
    ).userData['baseScaleY'] = 0.019;
    addEllipsoid(
      eye,
      `Eyelid | lower ${side}`,
      new Vector3(0, -0.048, 0.002),
      new Vector3(0.051, 0.012, 0.022),
      materials.skinShadow,
    ).userData['baseScaleY'] = 0.012;
    eye.userData['blink'] = 0;
  }
}

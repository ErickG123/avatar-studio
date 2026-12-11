import { Group, Vector3 } from 'three';
import type { MascotMaterials } from './mascot-materials';
import { addCurve, addEllipsoid } from './mascot-geometry';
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
    const eyeY = 0.056;
    const surfaceZ = faceSurfaceZ(proportions, eyeX, eyeY);
    // Seated in orbital socket with cornea proud of socket floor so skin never clips sclera
    eye.position.set(eyeX, eyeY, surfaceZ + 0.014);
    eye.rotation.y = side * 0.08;
    eye.scale.setScalar(proportions.eyeSize);
    head.add(eye);
    addEllipsoid(
      eye,
      `Eye | sclera ${side}`,
      new Vector3(0, 0, 0),
      new Vector3(0.045, 0.049, 0.03),
      materials.eyeWhite,
    ).userData['baseScaleY'] = 0.049;
    addEllipsoid(
      eye,
      `Eye | iris ${side}`,
      new Vector3(0, -0.001, 0.024),
      new Vector3(0.027, 0.034, 0.008),
      materials.eyeBlue,
    ).userData['baseScaleY'] = 0.034;
    addEllipsoid(
      eye,
      `Eye | pupil ${side}`,
      new Vector3(0, -0.002, 0.03),
      new Vector3(0.012, 0.018, 0.004),
      materials.eyeDeep,
    ).userData['baseScaleY'] = 0.018;
    addEllipsoid(
      eye,
      `Eye | catchlight ${side}`,
      new Vector3(-0.009, 0.01, 0.034),
      new Vector3(0.006, 0.008, 0.0025),
      materials.eyeWhite,
    ).userData['baseScaleY'] = 0.008;

    // Curved upper eyelid & subtle dark lash rim hugging the eyeball
    addCurve(
      eye,
      `Eyelid | upper ${side}`,
      [
        new Vector3(-0.044, 0.012, 0.006),
        new Vector3(-0.022, 0.041, 0.021),
        new Vector3(0, 0.047, 0.025),
        new Vector3(0.022, 0.04, 0.021),
        new Vector3(0.044, 0.01, 0.006),
      ],
      0.0075,
      materials.skin,
    ).userData['baseScaleY'] = 1;
    addCurve(
      eye,
      `Eyelid | lash ${side}`,
      [
        new Vector3(-0.043, 0.008, 0.009),
        new Vector3(-0.021, 0.036, 0.024),
        new Vector3(0, 0.041, 0.027),
        new Vector3(0.021, 0.035, 0.024),
        new Vector3(0.043, 0.007, 0.009),
      ],
      0.0032,
      materials.hair,
    ).userData['baseScaleY'] = 1;
    addCurve(
      eye,
      `Eyelid | lower ${side}`,
      [
        new Vector3(-0.041, -0.016, 0.006),
        new Vector3(-0.018, -0.041, 0.02),
        new Vector3(0, -0.044, 0.023),
        new Vector3(0.018, -0.041, 0.02),
        new Vector3(0.041, -0.016, 0.006),
      ],
      0.0048,
      materials.skinShadow,
    ).userData['baseScaleY'] = 1;
    eye.userData['blink'] = 0;
  }
}

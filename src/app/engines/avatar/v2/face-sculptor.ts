import { Float32BufferAttribute, Group, Mesh, Vector3 } from 'three';
import type { FacialProportions } from '../facial-proportions.model';
import { createFaceGeometry, faceSurfaceZ } from '../face-geometry-generator';
import { addEllipsoid } from '../mascot/mascot-geometry';
import type { MascotMaterials } from '../mascot/mascot-materials';
import { buildEars } from '../mascot/ear-generator';
import { buildEyebrows } from '../mascot/eyebrow-generator';
import { buildMouth } from '../mascot/mouth-generator';
import { buildNose } from '../mascot/nose-generator';
import { subdivideLoop } from './subdivision';

/** Adds vertex-consistent morph targets (smile, jawOpen) to the continuous V2 face mesh. */
function attachFaceMorphTargets(faceMesh: Mesh): void {
  const geo = faceMesh.geometry;
  const pos = geo.getAttribute('position');
  const count = pos.count;
  const smileDelta = new Float32Array(count * 3);
  const jawOpenDelta = new Float32Array(count * 3);

  for (let i = 0; i < count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (z > 0.04) {
      // Smile lifts cheeks & mouth corners gently
      const cornerWeight = Math.exp(-(((Math.abs(x) - 0.055) / 0.045) ** 2 + ((y + 0.085) / 0.05) ** 2));
      smileDelta[i * 3 + 1] = cornerWeight * 0.012;
      smileDelta[i * 3 + 2] = cornerWeight * 0.006;

      // JawOpen lowers chin & lower lip region
      const jawWeight = y < -0.095 ? Math.min(1, (-0.095 - y) / 0.14) : 0;
      jawOpenDelta[i * 3 + 1] = -jawWeight * 0.032;
      jawOpenDelta[i * 3 + 2] = -jawWeight * 0.008;
    }
  }

  geo.morphAttributes['position'] = [
    new Float32BufferAttribute(smileDelta, 3),
    new Float32BufferAttribute(jawOpenDelta, 3),
  ];
  geo.morphTargetsRelative = true;
  faceMesh.morphTargetDictionary = { smile: 0, jawOpen: 1 };
  faceMesh.morphTargetInfluences = [0, 0];
}

/** Builds V2 almond-shaped eyes with sculpted eyelids, radial irises, and natural catchlights. */
function buildV2AlmondEyes(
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
    eye.position.set(eyeX, eyeY, surfaceZ + 0.015);
    eye.rotation.y = side * 0.07;
    eye.scale.setScalar(proportions.eyeSize * 1.06);
    head.add(eye);

    addEllipsoid(
      eye,
      `Eye | sclera ${side}`,
      new Vector3(0, 0, 0),
      new Vector3(0.046, 0.045, 0.029),
      materials.eyeWhite,
    ).userData['baseScaleY'] = 0.045;

    addEllipsoid(
      eye,
      `Eye | iris ${side}`,
      new Vector3(0, -0.001, 0.023),
      new Vector3(0.028, 0.032, 0.008),
      materials.eyeBlue,
    ).userData['baseScaleY'] = 0.032;

    addEllipsoid(
      eye,
      `Eye | pupil ${side}`,
      new Vector3(0, -0.002, 0.029),
      new Vector3(0.013, 0.016, 0.004),
      materials.eyeDeep,
    ).userData['baseScaleY'] = 0.016;

    // Dual natural catchlights
    addEllipsoid(
      eye,
      `Eye | catchlight ${side}`,
      new Vector3(-0.009, 0.01, 0.033),
      new Vector3(0.006, 0.007, 0.0025),
      materials.eyeWhite,
    ).userData['baseScaleY'] = 0.007;

    // Almond upper eyelid hood & lash crease (alert, open, expressive)
    addEllipsoid(
      eye,
      `Eyelid | upper ${side}`,
      new Vector3(0, 0.039, 0.008),
      new Vector3(0.048, 0.013, 0.024),
      materials.skin,
    ).userData['baseScaleY'] = 0.013;

    addEllipsoid(
      eye,
      `Eyelid | lash ${side}`,
      new Vector3(0, 0.033, 0.016),
      new Vector3(0.046, 0.005, 0.02),
      materials.hair,
    ).userData['baseScaleY'] = 0.005;

    // Soft lower eyelid rim
    addEllipsoid(
      eye,
      `Eyelid | lower ${side}`,
      new Vector3(0, -0.038, 0.008),
      new Vector3(0.046, 0.01, 0.024),
      materials.skinShadow,
    ).userData['baseScaleY'] = 0.01;

    eye.userData['blink'] = 0;
  }
}

/** Builds the complete V2 head module with Loop-subdivided face, almond eyes, morphs, brows, nose, mouth, and ears. */
export function buildV2Head(
  parent: Group,
  materials: MascotMaterials,
  scale: number,
  eyeScale: number,
  proportions: FacialProportions,
  headY: number,
): Group {
  const head = new Group();
  head.name = 'Head module';
  head.position.set(0, headY, 0);
  head.scale.setScalar(scale);
  head.userData['headPivot'] = 'center';

  addEllipsoid(
    head,
    'Neck | visible skin transition',
    new Vector3(0, -0.17, -0.01),
    new Vector3(0.064, 0.115, 0.066),
    materials.skin,
  );

  const rawFace = createFaceGeometry(proportions);
  const smoothFace = subdivideLoop(rawFace, 1);
  rawFace.dispose();
  const faceMesh = new Mesh(smoothFace, materials.skinFace);
  faceMesh.name = 'Face | parametric continuous cranium';
  faceMesh.position.y = 0.055;
  faceMesh.castShadow = true;
  faceMesh.receiveShadow = true;
  attachFaceMorphTargets(faceMesh);
  head.add(faceMesh);

  const scaledProportions = { ...proportions, eyeSize: proportions.eyeSize * eyeScale };
  buildV2AlmondEyes(head, materials, scaledProportions);
  buildNose(head, materials, scaledProportions);
  buildMouth(head, materials);
  buildEyebrows(head, materials, scaledProportions);
  buildEars(head, materials);

  parent.add(head);
  return head;
}

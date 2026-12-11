import { Group } from 'three';
import { buildMascotFace } from './mascot-face';
import { buildMascotHair } from './mascot-hair';
import type { MascotMaterials } from './mascot-materials';
import { addEllipsoid } from './mascot-geometry';
import { Mesh, Vector3 } from 'three';
import type { FacialProportions, HairParameters } from '../facial-proportions.model';
import { createFaceGeometry } from '../face-geometry-generator';
import { DEFAULT_FACIAL_PROPORTIONS, DEFAULT_HAIR_PARAMETERS } from '../facial-proportions.model';

export function buildMascotHead(
  parent: Group,
  materials: MascotMaterials,
  scale: number,
  eyeScale: number,
  hairVolume: number,
  proportions: FacialProportions = DEFAULT_FACIAL_PROPORTIONS,
  hair: HairParameters = { ...DEFAULT_HAIR_PARAMETERS, hairVolume },
  headY: number = 1.64,
): Group {
  const head = new Group();
  head.name = 'Head module';
  head.position.set(0, headY, 0);
  head.scale.setScalar(scale);
  head.userData['headPivot'] = 'center';
  addEllipsoid(
    head,
    'Neck | visible skin transition',
    new Vector3(0, -0.175, -0.012),
    new Vector3(0.068, 0.115, 0.072),
    materials.skin,
  );
  const face = new Mesh(createFaceGeometry(proportions), materials.skinFace);
  face.name = 'Face | parametric continuous cranium';
  face.position.y = 0.055;
  face.castShadow = true;
  face.receiveShadow = true;
  head.add(face);
  buildMascotFace(head, materials, eyeScale, proportions);
  buildMascotHair(head, materials, hairVolume, hair);
  parent.add(head);
  return head;
}

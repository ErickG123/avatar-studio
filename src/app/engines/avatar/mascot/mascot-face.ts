import type { Group } from 'three';
import { DEFAULT_FACIAL_PROPORTIONS } from '../facial-proportions.model';
import type { FacialProportions } from '../facial-proportions.model';
import type { MascotMaterials } from './mascot-materials';
import { buildEyes } from './eye-generator';
import { buildNose } from './nose-generator';
import { buildMouth } from './mouth-generator';
import { buildEyebrows } from './eyebrow-generator';
import { buildEars } from './ear-generator';

export function buildMascotFace(
  head: Group,
  materials: MascotMaterials,
  eyeScale: number,
  values: FacialProportions = DEFAULT_FACIAL_PROPORTIONS,
): void {
  const proportions = { ...values, eyeSize: values.eyeSize * eyeScale };
  buildEyes(head, materials, proportions);
  buildNose(head, materials, proportions);
  buildMouth(head, materials);
  buildEyebrows(head, materials, proportions);
  buildEars(head, materials);
}

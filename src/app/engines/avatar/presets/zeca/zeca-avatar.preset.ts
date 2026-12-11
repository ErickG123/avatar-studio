import type { AvatarRecipe } from '../../avatar-recipe.model';
import type { MascotParameters } from '../../procedural-mascot.model';
import { ZECA_ARMOR_PRESET, ZECA_V1_ARMOR_PRESET } from './zeca-armor.preset';
import { ZECA_BODY_PRESET, ZECA_V1_BODY_PRESET } from './zeca-body.preset';
import { ZECA_FACIAL_PROPORTIONS } from './zeca-face.preset';
import { ZECA_HAIR_PRESET } from './zeca-hair.preset';
import { ZECA_MATERIAL_PALETTE } from './zeca-materials.preset';

/** Preserved AF-AUX-05 baseline preset for side-by-side comparison. */
export const ZECA_V1_MASCOT_PRESET: MascotParameters = {
  engineVersion: 'v1',
  seed: 20261211,
  heightMeters: ZECA_V1_BODY_PRESET.heightMeters,
  shoulderWidthMeters: ZECA_V1_BODY_PRESET.shoulderWidthMeters,
  headScale: ZECA_V1_BODY_PRESET.headScale,
  eyeScale: 1,
  hairVolume: 1,
  facialProportions: ZECA_FACIAL_PROPORTIONS,
  hair: ZECA_HAIR_PRESET,
  chestCenter: ZECA_V1_ARMOR_PRESET.chestCenter,
  armor: ZECA_V1_ARMOR_PRESET,
  body: ZECA_V1_BODY_PRESET,
  materials: ZECA_MATERIAL_PALETTE,
};

/** Current AF-AUX-06 anatomical & armor-integrated Zeca preset. */
export const ZECA_MASCOT_PRESET: MascotParameters = {
  engineVersion: 'v2',
  seed: 20261211,
  heightMeters: ZECA_BODY_PRESET.heightMeters,
  shoulderWidthMeters: ZECA_BODY_PRESET.shoulderWidthMeters,
  headScale: ZECA_BODY_PRESET.headScale,
  eyeScale: 1,
  hairVolume: 1,
  facialProportions: ZECA_FACIAL_PROPORTIONS,
  hair: ZECA_HAIR_PRESET,
  chestCenter: ZECA_ARMOR_PRESET.chestCenter,
  armor: ZECA_ARMOR_PRESET,
  body: ZECA_BODY_PRESET,
  materials: ZECA_MATERIAL_PALETTE,
};

export function createZecaAvatarRecipe(
  id: string = 'zeca-canonical-v2',
  name: string = 'Zeca — Tech Assistant v2',
): AvatarRecipe {
  return {
    schemaVersion: 1,
    id,
    name,
    preset: 'corporateTechMascot',
    seed: ZECA_MASCOT_PRESET.seed,
    heightMeters: ZECA_MASCOT_PRESET.heightMeters,
    shoulderWidthMeters: ZECA_MASCOT_PRESET.shoulderWidthMeters,
    headScale: ZECA_MASCOT_PRESET.headScale,
    skinTone: ZECA_MATERIAL_PALETTE.skin,
    hairColor: ZECA_HAIR_PRESET.hairColor,
    eyeColor: ZECA_MATERIAL_PALETTE.eyeBlue,
    armorColor: ZECA_MATERIAL_PALETTE.armor,
    accentColor: ZECA_MATERIAL_PALETTE.blue,
    accessories: [],
    updatedAt: new Date().toISOString(),
  };
}

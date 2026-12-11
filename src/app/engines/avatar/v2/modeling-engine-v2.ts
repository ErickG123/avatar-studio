import { Group } from 'three';
import { createMascotMaterials } from '../mascot/mascot-materials';
import type { MascotParameters } from '../procedural-mascot.model';
import { buildV2ConformedArmor } from './armor-conformer';
import { buildV2BodySkinnedMeshes } from './body-sculptor';
import { buildV2Head } from './face-sculptor';
import { buildV2Hair } from './hair-sculptor';
import { createV2Rig } from './rig-skinning';
import { ZECA_ANATOMY_V2 } from './v2.model';

/**
 * Modeling Engine V2: constructs a continuous, Loop-subdivided, skeletal SkinnedMesh
 * humanoid character with conformed armor, almond eyes, morph targets, and sculpted hair.
 */
export function createProceduralMascotV2(config: MascotParameters): Group {
  const root = new Group();
  root.name = 'Corporate Tech Mascot v2';
  root.userData['seed'] = config.seed;
  root.userData['source'] = 'procedural-v2';
  root.userData['design'] = 'Friendly futuristic assistant';

  const materials = createMascotMaterials(config.materials);
  const random = Math.abs(Math.sin(config.seed * 12.9898) * 43758.5453) % 1;
  materials.blue.color.offsetHSL((random - 0.5) * 0.012, 0, (random - 0.5) * 0.035);
  materials.hair.color.set(config.hair.hairColor);
  materials.hairHighlight.color.set(config.hair.hairHighlightColor);

  root.scale.setScalar(config.heightMeters / 1.82);

  const anatomy = ZECA_ANATOMY_V2;
  const rig = createV2Rig(anatomy);

  const bodyMeshes = buildV2BodySkinnedMeshes(anatomy, rig, {
    white: materials.armor,
    blue: materials.blue,
  });
  for (const mesh of bodyMeshes) {
    root.add(mesh);
  }

  buildV2ConformedArmor(root, anatomy, rig, materials);

  // Attach Head module to root at anatomy.headY so Head Lab isolation and facial retargeting stay consistent
  const head = buildV2Head(
    root,
    materials,
    config.headScale,
    config.eyeScale,
    config.facialProportions,
    anatomy.headY,
  );
  buildV2Hair(head, materials, config.hair);

  return root;
}

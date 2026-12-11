import { Group } from 'three';
import type { MascotParameters } from './procedural-mascot.model';
import { DEFAULT_MASCOT_PARAMETERS } from './procedural-mascot.model';
import { buildMascotHead } from './mascot/mascot-head';
import { buildMascotLimbs } from './mascot/mascot-limbs';
import { createMascotMaterials } from './mascot/mascot-materials';
import { buildMascotTorso } from './mascot/mascot-torso';
import { disposeMascotResources } from './mascot/mascot-geometry';

export function createProceduralMascot(parameters: Partial<MascotParameters> = {}): Group {
  const config = {
    ...DEFAULT_MASCOT_PARAMETERS,
    ...parameters,
    facialProportions: {
      ...DEFAULT_MASCOT_PARAMETERS.facialProportions,
      ...parameters.facialProportions,
    },
    hair: { ...DEFAULT_MASCOT_PARAMETERS.hair, ...parameters.hair },
  };
  if (
    !Number.isFinite(config.seed) ||
    !Number.isFinite(config.heightMeters) ||
    config.heightMeters <= 0 ||
    !Number.isFinite(config.shoulderWidthMeters) ||
    config.shoulderWidthMeters <= 0 ||
    !Number.isFinite(config.headScale) ||
    config.headScale <= 0 ||
    !Number.isFinite(config.eyeScale) ||
    config.eyeScale <= 0 ||
    !Number.isFinite(config.hairVolume) ||
    config.hairVolume <= 0
  ) {
    throw new RangeError(
      'Mascot parameters must be finite and positive (seed may be any finite number).',
    );
  }
  const hairValues = [
    config.hair.hairVolume,
    config.hair.hairlineHeight,
    config.hair.hairSweepDirection,
    config.hair.fringeLength,
    config.hair.quiffHeight,
    config.hair.strandDensity,
    config.hair.strandThickness,
    config.hair.sideHairVolume,
    config.hair.backHairVolume,
    config.hair.randomSeed,
  ];
  if (
    !hairValues.every(Number.isFinite) ||
    config.hair.hairVolume <= 0 ||
    config.hair.strandThickness <= 0
  )
    throw new RangeError('Hair parameters must be finite and positive where applicable.');

  const root = new Group();
  root.name = 'Corporate Tech Mascot v2';
  root.userData['seed'] = config.seed;
  root.userData['source'] = 'procedural';
  root.userData['design'] = 'Friendly futuristic assistant';
  const materials = createMascotMaterials();
  const random = Math.abs(Math.sin(config.seed * 12.9898) * 43758.5453) % 1;
  materials.blue.color.offsetHSL((random - 0.5) * 0.012, 0, (random - 0.5) * 0.035);
  root.scale.setScalar(config.heightMeters / 1.82);

  materials.hair.color.set(config.hair.hairColor);
  materials.hairHighlight.color.set(config.hair.hairHighlightColor);
  buildMascotTorso(root, materials, config.shoulderWidthMeters, config.chestCenter);
  buildMascotLimbs(root, config.shoulderWidthMeters, materials);
  buildMascotHead(
    root,
    materials,
    config.headScale,
    config.eyeScale,
    config.hairVolume,
    config.facialProportions,
    config.hair,
  );
  return root;
}

export function disposeProceduralMascot(root: Group): void {
  disposeMascotResources(root);
}

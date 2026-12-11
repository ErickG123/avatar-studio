import { ExtrudeGeometry, Mesh, Shape, Vector3 } from 'three';
import type { Group } from 'three';
import type { HairParameters } from '../facial-proportions.model';
import { DEFAULT_HAIR_PARAMETERS } from '../facial-proportions.model';
import { addEllipsoid } from './mascot-geometry';
import { addTaperedHairStrand } from './hair-strand-generator';
import type { MascotMaterials } from './mascot-materials';

function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

export function buildMascotHair(
  head: Group,
  materials: MascotMaterials,
  volume: number,
  parameters: HairParameters = { ...DEFAULT_HAIR_PARAMETERS, hairVolume: volume },
): void {
  const random = seeded(parameters.randomSeed);
  const density = Math.max(3, Math.min(14, Math.round(parameters.strandDensity)));
  addEllipsoid(
    head,
    'Hair | continuous fitted scalp cap',
    new Vector3(0, 0.142, 0.012),
    new Vector3(
      0.192 * parameters.sideHairVolume,
      0.182 * parameters.hairVolume,
      0.17 * parameters.backHairVolume,
    ),
    materials.hair,
  );

  if (parameters.hairStyle === 'classicQuiff') {
    const quiff = new Shape();
    quiff.moveTo(-0.15, 0.16);
    quiff.quadraticCurveTo(-0.1, 0.23, -0.035, 0.22);
    quiff.quadraticCurveTo(0.015, 0.31, 0.09, 0.24 + parameters.quiffHeight);
    quiff.quadraticCurveTo(0.15, 0.42, 0.16, 0.3);
    quiff.quadraticCurveTo(0.15, 0.21, 0.08, 0.18);
    quiff.quadraticCurveTo(-0.03, 0.2, -0.15, 0.16);
    const mesh = new Mesh(
      new ExtrudeGeometry(quiff, {
        depth: 0.06,
        bevelEnabled: true,
        bevelSegments: 5,
        bevelSize: 0.02,
        bevelThickness: 0.02,
        curveSegments: 16,
      }),
      materials.hairLight,
    );
    mesh.name = 'Hair | classic swept quiff preset';
    mesh.position.z = 0.09;
    mesh.castShadow = true;
    head.add(mesh);
    return;
  }

  for (let index = 0; index < density; index += 1) {
    const u = density === 1 ? 0.5 : index / (density - 1);
    const x = (u - 0.5) * 0.22;
    const sway = (random() - 0.5) * 0.018;
    const side = parameters.hairSweepDirection >= 0 ? 1 : -1;
    const start = new Vector3(
      x,
      parameters.hairlineHeight + random() * 0.012,
      0.112 - Math.abs(x) * 0.12,
    );
    const mid = new Vector3(
      x + side * (0.085 + sway),
      0.235 + parameters.quiffHeight * 0.28,
      0.083 - Math.abs(x) * 0.08,
    );
    const crest = new Vector3(
      x + side * (0.17 + sway),
      0.31 + parameters.quiffHeight * 0.62,
      0.02 - Math.abs(x) * 0.06,
    );
    const tip = new Vector3(
      x + side * (0.25 + sway),
      0.265 + parameters.quiffHeight * 0.28,
      -0.12 - Math.abs(x) * 0.07,
    );
    const colorVariant = random();
    const material =
      colorVariant > 0.78
        ? materials.hairHighlight
        : colorVariant > 0.38
          ? materials.hairLight
          : materials.hair;
    const strand = addTaperedHairStrand(
      head,
      `Hair | swept lock ${index + 1}`,
      [start, mid, crest, tip],
      parameters.strandThickness * (0.86 + random() * 0.28),
      material,
    );
    strand.userData['seedIndex'] = index;

    const groove = [
      start.clone().add(new Vector3(0.003, 0.004, 0.009)),
      mid.clone().add(new Vector3(0.003, 0.003, 0.009)),
      crest.clone().add(new Vector3(0.002, -0.001, 0.008)),
      tip.clone().add(new Vector3(0.001, -0.002, 0.006)),
    ];
    addTaperedHairStrand(
      head,
      `Hair | directional groove ${index + 1}`,
      groove,
      0.0015,
      materials.hairHighlight,
    );
  }
  for (let index = 0; index < 4; index += 1) {
    const y = 0.035 + index * 0.035;
    const points =
      index % 2 === 0
        ? [
            new Vector3(-0.145, y, -0.04),
            new Vector3(-0.075, y + 0.018, -0.13),
            new Vector3(0.02, y + 0.02, -0.178),
            new Vector3(0.12, y - 0.005, -0.105),
          ]
        : [
            new Vector3(0.145, y, -0.04),
            new Vector3(0.075, y + 0.018, -0.13),
            new Vector3(-0.02, y + 0.02, -0.178),
            new Vector3(-0.12, y - 0.005, -0.105),
          ];
    addTaperedHairStrand(
      head,
      `Hair | nape sweep ${index + 1}`,
      points,
      parameters.strandThickness * 0.75,
      materials.hairLight,
    );
  }
}

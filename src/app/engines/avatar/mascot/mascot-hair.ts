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
  const density = Math.max(6, Math.min(16, Math.round(parameters.strandDensity)));
  const side = parameters.hairSweepDirection >= 0 ? 1 : -1;

  // Continuous fitted scalp cap hugging the upper & back cranium (kept behind forehead/brow ridge)
  addEllipsoid(
    head,
    'Hair | continuous fitted scalp cap',
    new Vector3(0, 0.162, -0.036),
    new Vector3(
      0.196 * Math.max(0.9, parameters.sideHairVolume),
      0.175 * parameters.hairVolume,
      0.178 * Math.max(0.9, parameters.backHairVolume),
    ),
    materials.hair,
  );

  // Back & lower-crown hair volume for seamless 360-degree silhouette
  addEllipsoid(
    head,
    'Hair | back crown volume',
    new Vector3(0, 0.085, -0.072),
    new Vector3(
      0.184 * Math.max(0.88, parameters.sideHairVolume),
      0.155 * parameters.hairVolume,
      0.138 * Math.max(0.88, parameters.backHairVolume),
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

  // Top fill & swept quiff volume: organic curved locks with varied length, curl, and overlap
  const quiffLift = parameters.quiffHeight * 0.54;
  for (let index = 0; index < density; index += 1) {
    const u = density === 1 ? 0.5 : index / (density - 1);
    const xBase = (u - 0.5) * 0.265;
    const archCurve = 1 - Math.abs(u - 0.5) * 1.05;
    const sway = (random() - 0.5) * 0.028;
    const lengthJitter = (random() - 0.5) * 0.035;
    const heightJitter = (random() - 0.5) * 0.022;
    const startY = parameters.hairlineHeight + 0.048 + archCurve * 0.026 + random() * 0.014;
    const startZ = 0.132 - Math.abs(xBase) * 0.22 + (random() - 0.5) * 0.01;

    const start = new Vector3(xBase * 0.9, startY, startZ);
    const mid = new Vector3(
      xBase * 0.84 + side * (0.042 + sway),
      startY + 0.07 + quiffLift * 0.68 * Math.max(0.35, archCurve) + heightJitter,
      startZ - 0.048,
    );
    const crest = new Vector3(
      xBase * 0.72 + side * (0.075 + sway * 1.2),
      0.272 + quiffLift * Math.max(0.32, archCurve) + heightJitter,
      0.012 - Math.abs(xBase) * 0.15,
    );
    const crown = new Vector3(
      xBase * 0.65 + side * (0.052 + sway * 0.8),
      0.246 + quiffLift * 0.25,
      -0.095 - Math.abs(xBase) * 0.11 + lengthJitter * 0.5,
    );
    const tip = new Vector3(
      xBase * 0.62 + side * (0.03 + sway * 0.5),
      0.18 + random() * 0.025,
      -0.168 - Math.abs(xBase) * 0.04 + lengthJitter,
    );

    const colorVariant = random();
    const material =
      colorVariant > 0.78
        ? materials.hairHighlight
        : colorVariant > 0.36
          ? materials.hairLight
          : materials.hair;

    const strand = addTaperedHairStrand(
      head,
      `Hair | swept lock ${index + 1}`,
      [start, mid, crest, crown, tip],
      parameters.strandThickness * (1.22 + random() * 0.42),
      material,
      { depthRatio: 0.54, segments: 24, radial: 12, grooveDepth: 0.07 },
    );
    strand.userData['seedIndex'] = index;
  }

  // Front-lateral framing waves (signature Zeca topete contour)
  for (let layer = 0; layer < 4; layer += 1) {
    const t = layer / 3;
    const xOffset = (t - 0.35) * 0.14;
    const wavePoints = [
      new Vector3(xOffset - side * 0.06, 0.195 + t * 0.01, 0.132 - t * 0.01),
      new Vector3(xOffset + side * 0.01, 0.265 + quiffLift * 0.72, 0.105 - t * 0.015),
      new Vector3(xOffset + side * 0.085, 0.285 + quiffLift * 0.45, 0.025 - t * 0.02),
      new Vector3(xOffset + side * 0.115, 0.235, -0.075 - t * 0.015),
    ];
    addTaperedHairStrand(
      head,
      `Hair | quiff wave ${layer + 1}`,
      wavePoints,
      parameters.strandThickness * 1.18,
      layer % 2 === 0 ? materials.hairLight : materials.hair,
      { depthRatio: 0.48, segments: 22, radial: 12 },
    );
  }

  // Tapered side temple & sideburn locks hugging the skull cleanly
  for (const s of [-1, 1] as const) {
    for (let row = 0; row < 3; row += 1) {
      const yOff = row * 0.034;
      addTaperedHairStrand(
        head,
        `Hair | temple lock ${s}_${row + 1}`,
        [
          new Vector3(s * 0.158, 0.158 - yOff * 0.45, 0.072 - row * 0.015),
          new Vector3(s * 0.178, 0.135 - yOff * 0.55, 0.01 - row * 0.015),
          new Vector3(s * 0.172, 0.095 - yOff * 0.65, -0.078 - row * 0.01),
          new Vector3(s * 0.128, 0.062 - yOff * 0.7, -0.148),
        ],
        parameters.strandThickness * 0.72,
        row === 1 ? materials.hairLight : materials.hair,
        { depthRatio: 0.35, segments: 18, radial: 10 },
      );
    }
    // Neat tapered sideburn in front of the ear
    addTaperedHairStrand(
      head,
      `Hair | sideburn ${s}`,
      [
        new Vector3(s * 0.176, 0.115, 0.042),
        new Vector3(s * 0.18, 0.075, 0.038),
        new Vector3(s * 0.172, 0.034, 0.032),
      ],
      parameters.strandThickness * 0.5,
      materials.hair,
      { depthRatio: 0.32, segments: 12, radial: 8 },
    );
  }

  // Layered nape sweep locks covering the back of the skull
  for (let index = 0; index < 5; index += 1) {
    const y = 0.015 + index * 0.034;
    const zBack = -0.178 - (index % 2) * 0.008;
    const points =
      index % 2 === 0
        ? [
            new Vector3(-0.145, y + 0.012, -0.06),
            new Vector3(-0.075, y + 0.02, -0.145),
            new Vector3(0.02, y + 0.018, zBack),
            new Vector3(0.115, y - 0.008, -0.12),
          ]
        : [
            new Vector3(0.145, y + 0.012, -0.06),
            new Vector3(0.075, y + 0.02, -0.145),
            new Vector3(-0.02, y + 0.018, zBack),
            new Vector3(-0.115, y - 0.008, -0.12),
          ];
    addTaperedHairStrand(
      head,
      `Hair | nape sweep ${index + 1}`,
      points,
      parameters.strandThickness * 0.72,
      index % 2 === 0 ? materials.hair : materials.hairLight,
      { depthRatio: 0.4, segments: 18, radial: 10 },
    );
  }
}

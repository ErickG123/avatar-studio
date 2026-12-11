import { Mesh, Vector3 } from 'three';
import type { Group } from 'three';
import type { HairParameters } from '../facial-proportions.model';
import { createLoftedBodyGeometry, type LoftStation } from '../mascot/anatomical-loft-generator';
import { addTaperedHairStrand } from '../mascot/hair-strand-generator';
import type { MascotMaterials } from '../mascot/mascot-materials';
import { subdivideLoop } from './subdivision';

/**
 * Builds V2 cohesive sculpted hair: a Loop-subdivided asymmetric crown/quiff volume
 * merged visually with broad curved framing locks and tapered side/nape contours.
 */
export function buildV2Hair(
  head: Group,
  materials: MascotMaterials,
  parameters: HairParameters,
): void {
  const side = parameters.hairSweepDirection >= 0 ? 1 : -1;

  // 1. Subdivided anatomical scalp & back-crown shell
  const capStations: readonly LoftStation[] = [
    { y: 0.02, rx: 0.162, rz: 0.15, cz: -0.048 },
    { y: 0.11, rx: 0.192 * parameters.sideHairVolume, rz: 0.172, cz: -0.028 },
    { y: 0.21, rx: 0.196 * parameters.sideHairVolume, rz: 0.176, cz: -0.016 },
    { y: 0.295, rx: 0.158, rz: 0.152, cz: -0.008 },
    { y: 0.34, rx: 0.065, rz: 0.065, cz: -0.005 },
  ];
  const rawCap = createLoftedBodyGeometry(capStations, 24, 14);
  const smoothCap = subdivideLoop(rawCap, 1);
  rawCap.dispose();
  const capMesh = new Mesh(smoothCap, materials.hair);
  capMesh.name = 'Hair | continuous fitted scalp cap';
  capMesh.castShadow = true;
  capMesh.receiveShadow = true;
  head.add(capMesh);

  // 2. Subdivided asymmetric swept-quiff sculptural mass (solid core wave, never a comb)
  const quiffStations: readonly LoftStation[] = [
    { y: 0.185, rx: 0.125, rz: 0.095, cx: -side * 0.01, cz: 0.045 },
    { y: 0.245, rx: 0.145, rz: 0.118, cx: side * 0.018, cz: 0.052 },
    { y: 0.305 + parameters.quiffHeight * 0.14, rx: 0.132, rz: 0.115, cx: side * 0.036, cz: 0.032 },
    { y: 0.345 + parameters.quiffHeight * 0.16, rx: 0.088, rz: 0.085, cx: side * 0.042, cz: 0.005 },
  ];
  const rawQuiff = createLoftedBodyGeometry(quiffStations, 20, 10);
  const smoothQuiff = subdivideLoop(rawQuiff, 1);
  rawQuiff.dispose();
  const quiffMesh = new Mesh(smoothQuiff, materials.hair);
  quiffMesh.name = 'Hair | sculpted quiff mass';
  quiffMesh.castShadow = true;
  quiffMesh.receiveShadow = true;
  head.add(quiffMesh);

  // 3. Broad, overlapping framing waves blended over the sculpted mass
  const waveCount = 7;
  for (let i = 0; i < waveCount; i += 1) {
    const u = i / (waveCount - 1);
    const x0 = (u - 0.5) * 0.23;
    const arch = 1 - Math.abs(u - 0.45) * 0.9;
    const startY = parameters.hairlineHeight + 0.056 + arch * 0.022;
    const startZ = 0.125 - Math.abs(x0) * 0.22;

    addTaperedHairStrand(
      head,
      `Hair | swept lock ${i + 1}`,
      [
        new Vector3(x0 * 0.9, startY, startZ),
        new Vector3(x0 * 0.8 + side * 0.038, startY + 0.075 * arch, startZ - 0.045),
        new Vector3(x0 * 0.68 + side * 0.072, 0.295 + parameters.quiffHeight * 0.24 * arch, 0.015),
        new Vector3(x0 * 0.6 + side * 0.052, 0.265, -0.095),
        new Vector3(x0 * 0.55 + side * 0.02, 0.195, -0.165),
      ],
      parameters.strandThickness * (1.45 - Math.abs(u - 0.5) * 0.35),
      i % 3 === 1 ? materials.hairLight : materials.hair,
      { depthRatio: 0.52, segments: 24, radial: 12, grooveDepth: 0.06 },
    );
  }

  // 4. Sleek tapered sideburns hugging temples
  for (const s of [-1, 1] as const) {
    addTaperedHairStrand(
      head,
      `Hair | sideburn ${s}`,
      [
        new Vector3(s * 0.172, 0.125, 0.038),
        new Vector3(s * 0.176, 0.078, 0.034),
        new Vector3(s * 0.168, 0.034, 0.028),
      ],
      parameters.strandThickness * 0.52,
      materials.hair,
      { depthRatio: 0.32, segments: 12, radial: 8 },
    );
  }
}

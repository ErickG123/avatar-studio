import { describe, expect, it } from 'vitest';
import { Group, MeshStandardMaterial, Vector3 } from 'three';
import { addTaperedHairStrand } from './hair-strand-generator';

function averageRadius(positions: Float32Array, ring: number, radial = 10): number {
  const start = ring * (radial + 1) * 3;
  const center = new Vector3();
  for (let index = 0; index <= radial; index += 1)
    center.add(
      new Vector3(
        positions[start + index * 3],
        positions[start + index * 3 + 1],
        positions[start + index * 3 + 2],
      ),
    );
  center.multiplyScalar(1 / (radial + 1));
  let sum = 0;
  for (let index = 0; index <= radial; index += 1)
    sum += new Vector3(
      positions[start + index * 3],
      positions[start + index * 3 + 1],
      positions[start + index * 3 + 2],
    ).distanceTo(center);
  return sum / (radial + 1);
}

describe('variable-section swept hair strands', () => {
  it('generates deterministic closed, tapered sections with valid normals and indices', () => {
    const points = [
      new Vector3(-0.1, 0, 0.1),
      new Vector3(0, 0.16, 0.08),
      new Vector3(0.16, 0.28, -0.06),
    ];
    const first = new Group();
    const second = new Group();
    const material = new MeshStandardMaterial({ color: '#65402c' });
    const a = addTaperedHairStrand(first, 'strand', points, 0.04, material).geometry;
    const b = addTaperedHairStrand(second, 'strand', points, 0.04, material).geometry;
    const positionAttribute = a.getAttribute('position');
    expect(positionAttribute.array).toBeInstanceOf(Float32Array);
    if (!(positionAttribute.array instanceof Float32Array)) return;
    const positions = positionAttribute.array;
    const normals = a.getAttribute('normal');
    const indices = a.getIndex();
    expect(Array.from(positions)).toEqual(Array.from(b.getAttribute('position').array));
    const peakRadius = averageRadius(positions, 10);
    expect(averageRadius(positions, 0) / peakRadius).toBeCloseTo(0.65, 2);
    expect(averageRadius(positions, 15) / peakRadius).toBeCloseTo(0.55, 2);
    expect(averageRadius(positions, 20)).toBeLessThan(0.002);
    expect(indices?.array.every((index) => index < positions.length / 3)).toBe(true);
    expect(Array.from(normals.array).every(Number.isFinite)).toBe(true);
    expect(positions.length / 3).toBe(21 * 11 + 2);
    a.dispose();
    b.dispose();
    material.dispose();
  });
});

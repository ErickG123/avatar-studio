import { BufferGeometry, Float32BufferAttribute } from 'three';

export interface LoftStation {
  readonly y: number;
  readonly rx: number;
  readonly rz: number;
  readonly cx?: number;
  readonly cz?: number;
  readonly frontFlat?: number;
  readonly backFlat?: number;
}

const smoothstep = (t: number): number => t * t * (3 - 2 * t);

function sampleStations(stations: readonly LoftStation[], t: number): Required<LoftStation> {
  const scaled = Math.min(stations.length - 1.000001, Math.max(0, t * (stations.length - 1)));
  const idx = Math.floor(scaled);
  const f = smoothstep(scaled - idx);
  const a = stations[idx];
  const b = stations[idx + 1];
  const lerp = (va: number, vb: number): number => va + (vb - va) * f;
  return {
    y: lerp(a.y, b.y),
    rx: lerp(a.rx, b.rx),
    rz: lerp(a.rz, b.rz),
    cx: lerp(a.cx ?? 0, b.cx ?? 0),
    cz: lerp(a.cz ?? 0, b.cz ?? 0),
    frontFlat: lerp(a.frontFlat ?? 0, b.frontFlat ?? 0),
    backFlat: lerp(a.backFlat ?? 0, b.backFlat ?? 0),
  };
}

/** Builds a closed, smooth, variable-elliptical-section anatomical loft geometry. */
export function createLoftedBodyGeometry(
  stations: readonly LoftStation[],
  radialSegments = 28,
  lengthSegments = Math.max(12, stations.length * 4),
): BufferGeometry {
  if (stations.length < 2) throw new RangeError('Loft requires at least 2 stations.');
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let row = 0; row <= lengthSegments; row += 1) {
    const v = row / lengthSegments;
    const s = sampleStations(stations, v);
    for (let col = 0; col <= radialSegments; col += 1) {
      const u = col / radialSegments;
      const angle = u * Math.PI * 2;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const flat = sinA >= 0 ? s.frontFlat : s.backFlat;
      const zScale = 1 - flat * 0.25 * Math.abs(sinA);
      const x = s.cx + cosA * s.rx;
      const z = s.cz + sinA * s.rz * zScale;
      positions.push(x, s.y, z);
      uvs.push(u, v);
    }
  }

  for (let row = 0; row < lengthSegments; row += 1) {
    for (let col = 0; col < radialSegments; col += 1) {
      const a = row * (radialSegments + 1) + col;
      const b = a + radialSegments + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }

  const bottomCenterIdx = positions.length / 3;
  const first = stations[0];
  positions.push(first.cx ?? 0, first.y, first.cz ?? 0);
  uvs.push(0.5, 0);

  const topCenterIdx = positions.length / 3;
  const last = stations[stations.length - 1];
  positions.push(last.cx ?? 0, last.y, last.cz ?? 0);
  uvs.push(0.5, 1);

  const lastRing = lengthSegments * (radialSegments + 1);
  for (let col = 0; col < radialSegments; col += 1) {
    indices.push(bottomCenterIdx, col + 1, col);
    indices.push(topCenterIdx, lastRing + col, lastRing + col + 1);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

/** Builds a contoured partial-arc armor shell wrapping cleanly around an anatomical loft profile. */
export function createContouredArmorShellGeometry(
  stations: readonly LoftStation[],
  arcStartRadians: number,
  arcEndRadians: number,
  thickness: number,
  radialSegments = 22,
  lengthSegments = Math.max(10, stations.length * 3),
): BufferGeometry {
  if (stations.length < 2) throw new RangeError('Armor shell requires at least 2 stations.');
  const positions: number[] = [];
  const indices: number[] = [];

  // Outer surface (layer 0) and inner surface (layer 1)
  for (const offset of [thickness, 0]) {
    for (let row = 0; row <= lengthSegments; row += 1) {
      const v = row / lengthSegments;
      const s = sampleStations(stations, v);
      // Taper thickness gently at top/bottom edges
      const edgeTaper = Math.sin(Math.min(1, Math.max(0, v)) * Math.PI) ** 0.22;
      const localThick = offset * (0.35 + 0.65 * edgeTaper);
      for (let col = 0; col <= radialSegments; col += 1) {
        const u = col / radialSegments;
        const angle = arcStartRadians + u * (arcEndRadians - arcStartRadians);
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        const x = s.cx + cosA * (s.rx + localThick);
        const z = s.cz + sinA * (s.rz + localThick);
        positions.push(x, s.y, z);
      }
    }
  }

  const ringStride = radialSegments + 1;
  const layerStride = (lengthSegments + 1) * ringStride;

  // Outer surface triangles
  for (let row = 0; row < lengthSegments; row += 1) {
    for (let col = 0; col < radialSegments; col += 1) {
      const a = row * ringStride + col;
      const b = a + ringStride;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  // Inner surface triangles (reversed winding)
  for (let row = 0; row < lengthSegments; row += 1) {
    for (let col = 0; col < radialSegments; col += 1) {
      const a = layerStride + row * ringStride + col;
      const b = a + ringStride;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  // Side & end caps
  for (let row = 0; row < lengthSegments; row += 1) {
    const oL0 = row * ringStride;
    const oL1 = (row + 1) * ringStride;
    const iL0 = layerStride + oL0;
    const iL1 = layerStride + oL1;
    indices.push(oL0, oL1, iL0, oL1, iL1, iL0);

    const oR0 = row * ringStride + radialSegments;
    const oR1 = (row + 1) * ringStride + radialSegments;
    const iR0 = layerStride + oR0;
    const iR1 = layerStride + oR1;
    indices.push(oR0, iR0, oR1, oR1, iR0, iR1);
  }
  for (let col = 0; col < radialSegments; col += 1) {
    const oB0 = col;
    const oB1 = col + 1;
    const iB0 = layerStride + oB0;
    const iB1 = layerStride + oB1;
    indices.push(oB0, iB0, oB1, oB1, iB0, iB1);

    const topOff = lengthSegments * ringStride;
    const oT0 = topOff + col;
    const oT1 = topOff + col + 1;
    const iT0 = layerStride + oT0;
    const iT1 = layerStride + oT1;
    indices.push(oT0, oT1, iT0, oT1, iT1, iT0);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

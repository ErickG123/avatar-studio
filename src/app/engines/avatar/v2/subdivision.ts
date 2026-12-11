import { BufferGeometry, Float32BufferAttribute, Uint16BufferAttribute } from 'three';

function edgeKey(a: number, b: number): string {
  return a < b ? `${a}_${b}` : `${b}_${a}`;
}

/**
 * Pure TypeScript attribute-preserving Loop subdivision for closed or open triangle meshes.
 * Preserves UV coordinates, skinIndex/skinWeight (re-normalized), and morphAttributes.position.
 */
export function subdivideLoop(geometry: BufferGeometry, iterations = 1): BufferGeometry {
  let current = geometry;
  for (let iter = 0; iter < iterations; iter += 1) {
    current = subdivideOnce(current);
  }
  return current;
}

function subdivideOnce(geometry: BufferGeometry): BufferGeometry {
  const posAttr = geometry.getAttribute('position');
  const indexAttr = geometry.getIndex();
  if (!posAttr || !indexAttr) return geometry.clone();

  const srcCount = posAttr.count;
  const srcIndices = indexAttr.array;
  const uvAttr = geometry.getAttribute('uv');
  const colorAttr = geometry.getAttribute('color');
  const skinIdxAttr = geometry.getAttribute('skinIndex');
  const skinWgtAttr = geometry.getAttribute('skinWeight');
  const morphPositions = geometry.morphAttributes['position'] as Float32BufferAttribute[] | undefined;

  // Spatial weld map so seam-split vertices smooth as one topological vertex
  const spatialToUnique = new Map<string, number>();
  const uniqueOf = new Int32Array(srcCount);
  const uniqueReps: number[] = [];
  for (let i = 0; i < srcCount; i += 1) {
    const key = `${Math.round(posAttr.getX(i) * 1e4)}_${Math.round(posAttr.getY(i) * 1e4)}_${Math.round(posAttr.getZ(i) * 1e4)}`;
    let u = spatialToUnique.get(key);
    if (u === undefined) {
      u = uniqueReps.length;
      spatialToUnique.set(key, u);
      uniqueReps.push(i);
    }
    uniqueOf[i] = u;
  }

  // Build unique-vertex neighbor sets & edge opposite vertices
  const neighbors: Set<number>[] = Array.from({ length: uniqueReps.length }, () => new Set<number>());
  const edgeTriangles = new Map<string, number[]>();
  const triCount = Math.floor(srcIndices.length / 3);

  for (let t = 0; t < triCount; t += 1) {
    const ia = srcIndices[t * 3];
    const ib = srcIndices[t * 3 + 1];
    const ic = srcIndices[t * 3 + 2];
    const ua = uniqueOf[ia];
    const ub = uniqueOf[ib];
    const uc = uniqueOf[ic];
    neighbors[ua].add(ub);
    neighbors[ua].add(uc);
    neighbors[ub].add(ua);
    neighbors[ub].add(uc);
    neighbors[uc].add(ua);
    neighbors[uc].add(ub);

    for (const [p, q, opp] of [
      [ua, ub, uc],
      [ub, uc, ua],
      [uc, ua, ub],
    ] as const) {
      const k = edgeKey(p, q);
      const list = edgeTriangles.get(k);
      if (list) list.push(opp);
      else edgeTriangles.set(k, [opp]);
    }
  }

  // Compute smoothed positions for unique vertices
  const smoothedUniquePos = new Float32Array(uniqueReps.length * 3);
  for (let u = 0; u < uniqueReps.length; u += 1) {
    const rep = uniqueReps[u];
    const nSet = neighbors[u];
    const n = nSet.size;
    if (n < 3) {
      smoothedUniquePos[u * 3] = posAttr.getX(rep);
      smoothedUniquePos[u * 3 + 1] = posAttr.getY(rep);
      smoothedUniquePos[u * 3 + 2] = posAttr.getZ(rep);
      continue;
    }
    const beta = n === 3 ? 3 / 16 : 3 / (8 * n);
    let sx = 0;
    let sy = 0;
    let sz = 0;
    for (const nb of nSet) {
      const nbRep = uniqueReps[nb];
      sx += posAttr.getX(nbRep);
      sy += posAttr.getY(nbRep);
      sz += posAttr.getZ(nbRep);
    }
    const selfW = 1 - n * beta;
    smoothedUniquePos[u * 3] = posAttr.getX(rep) * selfW + sx * beta;
    smoothedUniquePos[u * 3 + 1] = posAttr.getY(rep) * selfW + sy * beta;
    smoothedUniquePos[u * 3 + 2] = posAttr.getZ(rep) * selfW + sz * beta;
  }

  const outPos: number[] = [];
  const outUv: number[] = [];
  const outColor: number[] = [];
  const outSkinIdx: number[] = [];
  const outSkinWgt: number[] = [];
  const outMorphs: number[][] = morphPositions ? morphPositions.map(() => []) : [];
  const outIndices: number[] = [];

  // Copy smoothed original vertices
  for (let i = 0; i < srcCount; i += 1) {
    const u = uniqueOf[i];
    outPos.push(smoothedUniquePos[u * 3], smoothedUniquePos[u * 3 + 1], smoothedUniquePos[u * 3 + 2]);
    if (uvAttr) outUv.push(uvAttr.getX(i), uvAttr.getY(i));
    if (colorAttr) outColor.push(colorAttr.getX(i), colorAttr.getY(i), colorAttr.getZ(i));
    if (skinIdxAttr && skinWgtAttr) {
      outSkinIdx.push(skinIdxAttr.getX(i), skinIdxAttr.getY(i), skinIdxAttr.getZ(i), skinIdxAttr.getW(i));
      outSkinWgt.push(skinWgtAttr.getX(i), skinWgtAttr.getY(i), skinWgtAttr.getZ(i), skinWgtAttr.getW(i));
    }
    if (morphPositions) {
      for (let m = 0; m < morphPositions.length; m += 1) {
        const mp = morphPositions[m];
        outMorphs[m].push(mp.getX(i), mp.getY(i), mp.getZ(i));
      }
    }
  }

  // Create midpoint vertices per (srcA, srcB) edge
  const midCache = new Map<string, number>();
  const getMidpoint = (a: number, b: number): number => {
    const k = edgeKey(a, b);
    const cached = midCache.get(k);
    if (cached !== undefined) return cached;

    const ua = uniqueOf[a];
    const ub = uniqueOf[b];
    const opps = edgeTriangles.get(edgeKey(ua, ub));
    let mx: number;
    let my: number;
    let mz: number;
    if (opps && opps.length === 2) {
      const r0 = uniqueReps[opps[0]];
      const r1 = uniqueReps[opps[1]];
      mx = (posAttr.getX(a) + posAttr.getX(b)) * 0.375 + (posAttr.getX(r0) + posAttr.getX(r1)) * 0.125;
      my = (posAttr.getY(a) + posAttr.getY(b)) * 0.375 + (posAttr.getY(r0) + posAttr.getY(r1)) * 0.125;
      mz = (posAttr.getZ(a) + posAttr.getZ(b)) * 0.375 + (posAttr.getZ(r0) + posAttr.getZ(r1)) * 0.125;
    } else {
      mx = (posAttr.getX(a) + posAttr.getX(b)) * 0.5;
      my = (posAttr.getY(a) + posAttr.getY(b)) * 0.5;
      mz = (posAttr.getZ(a) + posAttr.getZ(b)) * 0.5;
    }

    const idx = outPos.length / 3;
    outPos.push(mx, my, mz);
    if (uvAttr) outUv.push((uvAttr.getX(a) + uvAttr.getX(b)) * 0.5, (uvAttr.getY(a) + uvAttr.getY(b)) * 0.5);
    if (colorAttr) {
      outColor.push(
        (colorAttr.getX(a) + colorAttr.getX(b)) * 0.5,
        (colorAttr.getY(a) + colorAttr.getY(b)) * 0.5,
        (colorAttr.getZ(a) + colorAttr.getZ(b)) * 0.5,
      );
    }
    if (skinIdxAttr && skinWgtAttr) {
      // Preserve primary bone weights from vertex a/b cleanly
      outSkinIdx.push(skinIdxAttr.getX(a), skinIdxAttr.getY(a), skinIdxAttr.getZ(a), skinIdxAttr.getW(a));
      const w0 = skinWgtAttr.getX(a);
      const w1 = skinWgtAttr.getY(a);
      const w2 = skinWgtAttr.getZ(a);
      const w3 = skinWgtAttr.getW(a);
      const sum = w0 + w1 + w2 + w3 || 1;
      outSkinWgt.push(w0 / sum, w1 / sum, w2 / sum, w3 / sum);
    }
    if (morphPositions) {
      for (let m = 0; m < morphPositions.length; m += 1) {
        const mp = morphPositions[m];
        outMorphs[m].push((mp.getX(a) + mp.getX(b)) * 0.5, (mp.getY(a) + mp.getY(b)) * 0.5, (mp.getZ(a) + mp.getZ(b)) * 0.5);
      }
    }
    midCache.set(k, idx);
    return idx;
  };

  for (let t = 0; t < triCount; t += 1) {
    const a = srcIndices[t * 3];
    const b = srcIndices[t * 3 + 1];
    const c = srcIndices[t * 3 + 2];
    const ab = getMidpoint(a, b);
    const bc = getMidpoint(b, c);
    const ca = getMidpoint(c, a);
    outIndices.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  }

  const result = new BufferGeometry();
  result.setAttribute('position', new Float32BufferAttribute(outPos, 3));
  if (uvAttr) result.setAttribute('uv', new Float32BufferAttribute(outUv, 2));
  if (colorAttr) result.setAttribute('color', new Float32BufferAttribute(outColor, 3));
  if (skinIdxAttr && skinWgtAttr) {
    result.setAttribute('skinIndex', new Uint16BufferAttribute(outSkinIdx, 4));
    result.setAttribute('skinWeight', new Float32BufferAttribute(outSkinWgt, 4));
  }
  if (morphPositions) {
    result.morphAttributes['position'] = outMorphs.map(
      (arr) => new Float32BufferAttribute(arr, 3),
    );
    if (geometry.morphTargetsRelative) result.morphTargetsRelative = true;
  }
  result.setIndex(outIndices);
  result.computeVertexNormals();
  result.computeBoundingSphere();
  return result;
}

import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three';
import type { FacialProportions } from './facial-proportions.model';

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));
const gaussian = (x: number, y: number, cx: number, cy: number, sx: number, sy: number): number =>
  Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2) * 0.5);

export function validateFacialProportions(parameters: FacialProportions): readonly string[] {
  const values = Object.values(parameters);
  const issues: string[] = [];
  if (!values.every(Number.isFinite)) issues.push('Facial proportions must be finite.');
  if (parameters.headWidth < 0.3 || parameters.headWidth > 0.56)
    issues.push('headWidth must be between 0.3 and 0.56 meters.');
  if (parameters.headHeight < 0.42 || parameters.headHeight > 0.72)
    issues.push('headHeight must be between 0.42 and 0.72 meters.');
  if (parameters.headDepth < 0.26 || parameters.headDepth > 0.48)
    issues.push('headDepth must be between 0.26 and 0.48 meters.');
  if (parameters.eyeSize < 0.7 || parameters.eyeSize > 1.3)
    issues.push('eyeSize must be between 0.7 and 1.3.');
  if (parameters.eyeSpacing < 0.11 || parameters.eyeSpacing > 0.21)
    issues.push('eyeSpacing must be between 0.11 and 0.21 meters.');
  if (parameters.jawWidth < 0.22 || parameters.jawWidth > parameters.headWidth)
    issues.push('jawWidth must fit inside the head width.');
  return issues;
}

/** One continuous polar surface with smooth forehead, temple, brow, cheek, socket, nasal and chin relief. */
export function createFaceGeometry(parameters: FacialProportions): BufferGeometry {
  const issues = validateFacialProportions(parameters);
  if (issues.length) throw new RangeError(issues.join(' '));
  const rows = 64;
  const columns = 104;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const width = parameters.headWidth * 0.5;
  const height = parameters.headHeight * 0.5;
  const depth = parameters.headDepth * 0.5;

  const baseColor = new Color('#ffffff');
  const blushColor = new Color('#f7c9b8');
  const shadowColor = new Color('#ebd0c2');
  const scratch = new Color();

  for (let row = 0; row <= rows; row += 1) {
    const v = row / rows;
    const y = (v * 2 - 1) * height;
    const verticalShape = Math.sqrt(Math.max(0.022, 1 - ((y + height * 0.015) / height) ** 2));
    // Smooth youthful jaw & chin taper on the lower half
    const lowerRatio = clamp01((0.12 - y / height) * 0.62);
    const jawTaper = lowerRatio * lowerRatio * (3 - 2 * lowerRatio) * parameters.jawDefinition;
    const jawWidth = width * (1 - jawTaper * (1 - parameters.jawWidth / parameters.headWidth));
    const chinPinch = clamp01((-0.55 - y / height) * 1.6);
    const effectiveWidth = jawWidth * (1 - chinPinch * 0.16);

    for (let column = 0; column <= columns; column += 1) {
      const angle = (column / columns) * Math.PI * 2;
      const sinA = Math.sin(angle);
      const frontWeight = Math.max(0, sinA) ** 5;
      let x = Math.cos(angle) * effectiveWidth * verticalShape;
      let z = sinA * depth * verticalShape;
      const absX = Math.abs(x);

      // Soft temple sculpting so the upper head is not overly spherical
      const temple = gaussian(absX, y, width * 0.82, 0.075, 0.042, 0.055);
      x *= 1 - temple * 0.055;

      // Subtle brow ridge above eye sockets
      const browRidge = gaussian(absX, y, parameters.eyeSpacing * 0.5, 0.105, 0.048, 0.018);

      // Recessed orbital sockets for natural eye integration
      const sockets = gaussian(absX, y, parameters.eyeSpacing * 0.5, 0.052, 0.044, 0.032);

      // Malar cheekbones & soft lower cheeks
      const cheeks = gaussian(
        absX,
        y,
        parameters.headWidth * 0.25,
        -0.022 + parameters.cheekboneHeight,
        0.046,
        0.048,
      );
      const lowerCheek = gaussian(absX, y, parameters.headWidth * 0.2, -0.085, 0.05, 0.045);

      // Integrated nose: bridge, rounded tip, and subtle alae
      const noseBridge = gaussian(absX, y, 0, 0.018, parameters.noseWidth * 0.52, 0.072);
      const noseTip = gaussian(
        absX,
        y,
        0,
        -0.038 + parameters.noseHeight,
        parameters.noseWidth * 0.65,
        0.026,
      );
      const noseAlar = gaussian(
        absX,
        y,
        parameters.noseWidth * 0.42,
        -0.048 + parameters.noseHeight,
        parameters.noseWidth * 0.3,
        0.016,
      );

      // Mouth mound, mentolabial crease, and tapered chin
      const muzzle = gaussian(absX, y, 0, -0.1, 0.058, 0.034);
      const chinCrease = gaussian(absX, y, 0, -0.148, 0.045, 0.014);
      const chin = gaussian(
        absX,
        y,
        0,
        -height * 0.74 - parameters.chinLength * 0.16,
        0.068,
        0.034,
      );

      z +=
        frontWeight *
        (parameters.faceDepth *
          (browRidge * 0.22 +
            cheeks * parameters.cheekVolume * 11.5 +
            lowerCheek * parameters.cheekVolume * 4.5 +
            noseBridge * 0.85 +
            noseTip * 1.05 +
            noseAlar * 0.42 +
            muzzle * 0.28 -
            chinCrease * 0.16 +
            chin * 0.24) -
          sockets * parameters.eyeSocketDepth);

      if (Math.abs(y) > height * 0.48) x *= 1 - parameters.foreheadHeight * 0.08;
      positions.push(x, y, z);

      // Subtle natural skin tinting (rosier cheeks/nose tip, softer socket/under-chin shadow)
      const blushAmount = clamp01((cheeks * 0.65 + noseTip * 0.45) * frontWeight);
      const shadeAmount = clamp01((sockets * 0.55 + chinCrease * 0.45) * frontWeight);
      scratch.copy(baseColor).lerp(blushColor, blushAmount * 0.55).lerp(shadowColor, shadeAmount * 0.4);
      colors.push(scratch.r, scratch.g, scratch.b);
    }
  }
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const a = row * (columns + 1) + column;
      const b = a + columns + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function faceSurfaceZ(parameters: FacialProportions, x: number, y: number): number {
  const width = parameters.headWidth * 0.5;
  const height = parameters.headHeight * 0.5;
  const depth = parameters.headDepth * 0.5;
  const elliptical = Math.max(0.02, 1 - (x / width) ** 2 - ((y + height * 0.015) / height) ** 2);
  const socket = gaussian(Math.abs(x), y, parameters.eyeSpacing * 0.5, 0.052, 0.044, 0.032);
  const bridge = gaussian(Math.abs(x), y, 0, 0.018, parameters.noseWidth * 0.52, 0.072);
  const tip = gaussian(
    Math.abs(x),
    y,
    0,
    -0.038 + parameters.noseHeight,
    parameters.noseWidth * 0.65,
    0.026,
  );
  return (
    Math.sqrt(elliptical) * depth +
    parameters.faceDepth * (bridge * 0.85 + tip * 1.05) -
    socket * parameters.eyeSocketDepth
  );
}

export function hasFiniteFaceGeometry(geometry: BufferGeometry): boolean {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  if (!normal || position.count !== normal.count) return false;
  const vector = new Vector3();
  for (let index = 0; index < position.count; index += 1) {
    if (![position.getX(index), position.getY(index), position.getZ(index)].every(Number.isFinite))
      return false;
    vector.set(normal.getX(index), normal.getY(index), normal.getZ(index));
    if (!Number.isFinite(vector.lengthSq()) || vector.lengthSq() < 0.5) return false;
  }
  return true;
}

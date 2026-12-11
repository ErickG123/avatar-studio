import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';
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

/** One continuous polar surface with smooth forehead, cheek, socket, nasal and chin relief. */
export function createFaceGeometry(parameters: FacialProportions): BufferGeometry {
  const issues = validateFacialProportions(parameters);
  if (issues.length) throw new RangeError(issues.join(' '));
  const rows = 56;
  const columns = 96;
  const positions: number[] = [];
  const indices: number[] = [];
  const width = parameters.headWidth * 0.5;
  const height = parameters.headHeight * 0.5;
  const depth = parameters.headDepth * 0.5;

  for (let row = 0; row <= rows; row += 1) {
    const v = row / rows;
    const y = (v * 2 - 1) * height;
    const verticalShape = Math.sqrt(Math.max(0.025, 1 - ((y + height * 0.02) / height) ** 2));
    const jawTaper = clamp01((0.1 - y / height) * 0.54) * parameters.jawDefinition;
    const jawWidth = width * (1 - jawTaper * (1 - parameters.jawWidth / parameters.headWidth));
    for (let column = 0; column <= columns; column += 1) {
      const angle = (column / columns) * Math.PI * 2;
      const frontWeight = Math.max(0, Math.sin(angle)) ** 8;
      let x = Math.cos(angle) * jawWidth * verticalShape;
      let z = Math.sin(angle) * depth * verticalShape;
      const absX = Math.abs(x);
      const sockets = gaussian(absX, y, parameters.eyeSpacing * 0.5, 0.055, 0.053, 0.035);
      const cheeks = gaussian(
        absX,
        y,
        parameters.headWidth * 0.27,
        -0.03 + parameters.cheekboneHeight,
        0.047,
        0.052,
      );
      const noseBridge = gaussian(absX, y, 0, 0.005, parameters.noseWidth * 0.66, 0.082);
      const noseTip = gaussian(
        absX,
        y,
        0,
        -0.04 + parameters.noseHeight,
        parameters.noseWidth * 0.75,
        0.03,
      );
      const noseAlar = gaussian(
        absX,
        y,
        parameters.noseWidth * 0.45,
        -0.052,
        parameters.noseWidth * 0.34,
        0.017,
      );
      const muzzle = gaussian(absX, y, 0, -0.102, 0.062, 0.04);
      const chin = gaussian(
        absX,
        y,
        0,
        -height * 0.77 - parameters.chinLength * 0.18,
        0.085,
        0.035,
      );
      z +=
        frontWeight *
        (parameters.faceDepth *
          (cheeks * parameters.cheekVolume * 12 +
            noseBridge * 0.75 +
            noseTip * 0.85 +
            noseAlar * 0.38 +
            muzzle * 0.25 +
            chin * 0.14) -
          sockets * parameters.eyeSocketDepth);
      if (Math.abs(y) > height * 0.45) x *= 1 - parameters.foreheadHeight * 0.1;
      positions.push(x, y, z);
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
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function faceSurfaceZ(parameters: FacialProportions, x: number, y: number): number {
  const width = parameters.headWidth * 0.5;
  const height = parameters.headHeight * 0.5;
  const depth = parameters.headDepth * 0.5;
  const elliptical = Math.max(0.02, 1 - (x / width) ** 2 - ((y + height * 0.02) / height) ** 2);
  const socket = gaussian(Math.abs(x), y, parameters.eyeSpacing * 0.5, 0.055, 0.053, 0.035);
  const bridge = gaussian(Math.abs(x), y, 0, 0.005, parameters.noseWidth * 0.66, 0.082);
  const tip = gaussian(
    Math.abs(x),
    y,
    0,
    -0.04 + parameters.noseHeight,
    parameters.noseWidth * 0.75,
    0.03,
  );
  return (
    Math.sqrt(elliptical) * depth +
    parameters.faceDepth * (bridge * 0.75 + tip * 0.85) -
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

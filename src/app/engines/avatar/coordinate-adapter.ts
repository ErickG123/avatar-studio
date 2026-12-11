import type { BonePose, CoordinateTransform, QuaternionValue, Vector3Value } from './avatar.model';

export interface CoordinateAdapter {
  convertPose(pose: BonePose, transform: CoordinateTransform): BonePose;
}

export function convertPose(pose: BonePose, transform: CoordinateTransform): BonePose {
  const values = [
    ...Object.values(pose.position),
    ...Object.values(pose.rotation),
    ...Object.values(transform.translationMeters),
    ...Object.values(transform.rotation),
    ...Object.values(transform.scale),
  ];
  if (!values.every(Number.isFinite))
    throw new Error('Coordinate transform contains a non-finite value.');
  if (transform.scale.x === 0 || transform.scale.y === 0 || transform.scale.z === 0) {
    throw new Error('Coordinate transform scale components must be non-zero.');
  }
  if (transform.sourceFrame === transform.targetFrame)
    throw new Error('Coordinate transform source and target frames must differ.');
  const transformRotation = normalizeQuaternion(transform.rotation);
  const sourceRotation = normalizeQuaternion(pose.rotation);
  const scaled = {
    x: pose.position.x * transform.scale.x,
    y: pose.position.y * transform.scale.y,
    z: pose.position.z * transform.scale.z,
  };
  const position = rotateVector(scaled, transformRotation);
  const rotation = multiplyQuaternion(transformRotation, sourceRotation);
  return {
    position: {
      x: position.x + transform.translationMeters.x,
      y: position.y + transform.translationMeters.y,
      z: position.z + transform.translationMeters.z,
    },
    rotation: normalizeQuaternion(rotation),
  };
}

function rotateVector(vector: Vector3Value, quaternion: QuaternionValue): Vector3Value {
  const axis = { x: quaternion.x, y: quaternion.y, z: quaternion.z };
  const cross = {
    x: axis.y * vector.z - axis.z * vector.y,
    y: axis.z * vector.x - axis.x * vector.z,
    z: axis.x * vector.y - axis.y * vector.x,
  };
  const cross2 = {
    x: axis.y * cross.z - axis.z * cross.y,
    y: axis.z * cross.x - axis.x * cross.z,
    z: axis.x * cross.y - axis.y * cross.x,
  };
  return {
    x: vector.x + 2 * (quaternion.w * cross.x + cross2.x),
    y: vector.y + 2 * (quaternion.w * cross.y + cross2.y),
    z: vector.z + 2 * (quaternion.w * cross.z + cross2.z),
  };
}

function multiplyQuaternion(a: QuaternionValue, b: QuaternionValue): QuaternionValue {
  return {
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  };
}

function normalizeQuaternion(value: QuaternionValue): QuaternionValue {
  const length = Math.hypot(value.x, value.y, value.z, value.w);
  if (length < 1e-12) throw new Error('Coordinate transform produced a zero quaternion.');
  return { x: value.x / length, y: value.y / length, z: value.z / length, w: value.w / length };
}

import { Quaternion, Vector3 } from 'three';
import type { QuaternionValue, Vector3Value } from './avatar.model';
import type {
  BodyPoseOptions,
  PoseFrame,
  PoseLandmark,
  TwoBoneIkResult,
  UpperBodyBonePose,
} from './body-pose.model';
import { DEFAULT_BODY_POSE_OPTIONS } from './body-pose.model';

export const POSE_LANDMARK_INDEX = {
  nose: 0,
  leftShoulder: 11,
  rightShoulder: 12,
  leftElbow: 13,
  rightElbow: 14,
  leftWrist: 15,
  rightWrist: 16,
  leftHip: 23,
  rightHip: 24,
  leftKnee: 25,
  rightKnee: 26,
  leftAnkle: 27,
  rightAnkle: 28,
} as const;

const finiteVector = (point: Vector3Value): boolean =>
  [point.x, point.y, point.z].every(Number.isFinite);

export function validatePoseFrame(frame: PoseFrame): readonly string[] {
  const issues: string[] = [];
  if (!Number.isFinite(frame.timestamp) || frame.timestamp < 0)
    issues.push('Invalid pose timestamp.');
  if (!Number.isFinite(frame.inferenceMs) || frame.inferenceMs < 0)
    issues.push('Invalid inference duration.');
  if (
    !Number.isInteger(frame.width) ||
    frame.width < 1 ||
    !Number.isInteger(frame.height) ||
    frame.height < 1
  )
    issues.push('Invalid pose frame dimensions.');
  if (frame.landmarks.length !== 33) issues.push('Pose frame must contain 33 landmarks.');
  for (const [index, point] of frame.landmarks.entries()) {
    if (![point.x, point.y, point.z, point.visibility, point.presence].every(Number.isFinite))
      issues.push(`Landmark ${index} must be finite.`);
    if (point.visibility < 0 || point.visibility > 1 || point.presence < 0 || point.presence > 1)
      issues.push(`Landmark ${index} confidence must be in [0, 1].`);
    if (Math.abs(point.x) > 2 || Math.abs(point.y) > 2 || Math.abs(point.z) > 2)
      issues.push(`Landmark ${index} is outside supported normalized bounds.`);
  }
  return [...new Set(issues)];
}

export function solveTwoBoneIk(
  rootValue: Vector3Value,
  targetValue: Vector3Value,
  poleValue: Vector3Value,
  upperLength: number,
  lowerLength: number,
): TwoBoneIkResult | undefined {
  if (
    ![rootValue, targetValue, poleValue].every(finiteVector) ||
    ![upperLength, lowerLength].every(Number.isFinite) ||
    upperLength <= 0 ||
    lowerLength <= 0
  )
    return undefined;
  const root = new Vector3(rootValue.x, rootValue.y, rootValue.z);
  const requested = new Vector3(targetValue.x, targetValue.y, targetValue.z);
  const pole = new Vector3(poleValue.x, poleValue.y, poleValue.z);
  const difference = requested.clone().sub(root);
  const rawDistance = difference.length();
  const minReach = Math.abs(upperLength - lowerLength) + 1e-5;
  const maxReach = upperLength + lowerLength - 1e-5;
  const distance = Math.max(minReach, Math.min(maxReach, rawDistance));
  const direction = rawDistance > 1e-8 ? difference.normalize() : new Vector3(0, -1, 0);
  const target = root.clone().addScaledVector(direction, distance);
  const projectedPole = pole.clone().sub(root).projectOnPlane(direction);
  if (projectedPole.lengthSq() < 1e-8) projectedPole.set(0, 0, 1).projectOnPlane(direction);
  if (projectedPole.lengthSq() < 1e-8) projectedPole.set(1, 0, 0).projectOnPlane(direction);
  const bend = projectedPole.normalize();
  const along = (upperLength ** 2 - lowerLength ** 2 + distance ** 2) / (2 * distance);
  const perpendicular = Math.sqrt(Math.max(0, upperLength ** 2 - along ** 2));
  const elbow = root.clone().addScaledVector(direction, along).addScaledVector(bend, perpendicular);
  return {
    elbow: { x: elbow.x, y: elbow.y, z: elbow.z },
    target: { x: target.x, y: target.y, z: target.z },
    reachable: rawDistance >= minReach && rawDistance <= maxReach,
    distance,
  };
}

export function landmarkToAvatar(
  point: PoseLandmark,
  mirrorX: boolean,
  scaleMetersPerUnit: number,
): Vector3Value {
  if (
    ![point.x, point.y, point.z, scaleMetersPerUnit].every(Number.isFinite) ||
    scaleMetersPerUnit <= 0
  )
    throw new RangeError('Invalid pose coordinate or scale.');
  return {
    x: (mirrorX ? 1 - point.x : point.x) * scaleMetersPerUnit,
    y: (1 - point.y) * scaleMetersPerUnit,
    z: -point.z * scaleMetersPerUnit,
  };
}

export function retargetUpperBody(
  frame: PoseFrame,
  options: BodyPoseOptions = DEFAULT_BODY_POSE_OPTIONS,
): readonly (TwoBoneIkResult | undefined)[] {
  if (validatePoseFrame(frame).length) return [];
  const landmarks = frame.landmarks;
  const point = (index: number): PoseLandmark | undefined => {
    const candidate = landmarks[index];
    return candidate &&
      candidate.visibility >= options.minimumVisibility &&
      candidate.presence >= options.minimumVisibility
      ? candidate
      : undefined;
  };
  const toAvatar = (value: PoseLandmark): Vector3Value =>
    landmarkToAvatar(value, options.mirrorX, 1);
  const arms = [
    [
      POSE_LANDMARK_INDEX.leftShoulder,
      POSE_LANDMARK_INDEX.leftWrist,
      POSE_LANDMARK_INDEX.leftElbow,
    ],
    [
      POSE_LANDMARK_INDEX.rightShoulder,
      POSE_LANDMARK_INDEX.rightWrist,
      POSE_LANDMARK_INDEX.rightElbow,
    ],
  ] as const;
  return arms.map(([shoulderIndex, wristIndex, elbowIndex]) => {
    const shoulder = point(shoulderIndex);
    const wrist = point(wristIndex);
    const elbow = point(elbowIndex);
    if (!shoulder || !wrist) return undefined;
    const root = toAvatar(shoulder);
    const target = toAvatar(wrist);
    const pole = elbow
      ? toAvatar(elbow)
      : { x: root.x, y: root.y, z: root.z + options.poleDistance };
    return solveTwoBoneIk(root, target, pole, ...options.armLengths);
  });
}

const REST_DOWN = new Vector3(0, -1, 0);
const REST_UP = new Vector3(0, 1, 0);

function toQuaternionValue(q: Quaternion): QuaternionValue {
  return { x: q.x, y: q.y, z: q.z, w: q.w };
}

function landmarkToDirSpace(point: PoseLandmark, mirrorX: boolean): Vector3 {
  const x = (mirrorX ? 1 - point.x : point.x) - 0.5;
  const y = -(point.y - 0.5);
  const z = -point.z;
  return new Vector3(x, y, z);
}

/** Converts MediaPipe Pose landmarks into local bone quaternions for Zeca's upper body and arms. */
export function retargetUpperBodyBones(
  frame: PoseFrame,
  options: BodyPoseOptions = DEFAULT_BODY_POSE_OPTIONS,
): UpperBodyBonePose {
  if (validatePoseFrame(frame).length) {
    return {
      timestamp: frame.timestamp,
      leftConfidence: 0,
      rightConfidence: 0,
      partialLeft: false,
      partialRight: false,
    };
  }
  const lm = frame.landmarks;
  const visible = (index: number, min = options.minimumVisibility): PoseLandmark | undefined => {
    const p = lm[index];
    return p && p.visibility >= min && p.presence >= min ? p : undefined;
  };

  const leftIndices = options.mirrorX ? [11, 13, 15] : [12, 14, 16];
  const rightIndices = options.mirrorX ? [12, 14, 16] : [11, 13, 15];

  const solveArm = (
    shoulderIdx: number,
    elbowIdx: number,
    wristIdx: number,
  ): {
    upper?: QuaternionValue;
    lower?: QuaternionValue;
    confidence: number;
    partial: boolean;
  } => {
    const s = visible(shoulderIdx, options.minimumVisibility * 0.8);
    const e = visible(elbowIdx, options.minimumVisibility * 0.75);
    const w = visible(wristIdx, options.minimumVisibility * 0.7);
    if (!s || (!e && !w)) return { confidence: 0, partial: false };

    const sVec = landmarkToDirSpace(s, options.mirrorX);
    let eVec = e ? landmarkToDirSpace(e, options.mirrorX) : undefined;
    const wVec = w ? landmarkToDirSpace(w, options.mirrorX) : undefined;
    let partial = false;

    if (!eVec && wVec) {
      const ik = solveTwoBoneIk(
        sVec,
        wVec,
        new Vector3(sVec.x, sVec.y - 0.25, sVec.z - 0.2),
        0.22,
        0.2,
      );
      if (ik) eVec = new Vector3(ik.elbow.x, ik.elbow.y, ik.elbow.z);
      partial = true;
    }
    if (!eVec) return { confidence: 0, partial: false };

    const upperDir = eVec.clone().sub(sVec);
    if (upperDir.lengthSq() < 1e-6) return { confidence: 0, partial: false };
    upperDir.normalize();
    const upperQuat = new Quaternion().setFromUnitVectors(REST_DOWN, upperDir).normalize();

    let lowerQuat: Quaternion | undefined;
    if (wVec) {
      const lowerDir = wVec.clone().sub(eVec);
      if (lowerDir.lengthSq() > 1e-6) {
        lowerDir.normalize();
        const lowerWorld = new Quaternion().setFromUnitVectors(REST_DOWN, lowerDir).normalize();
        lowerQuat = upperQuat.clone().invert().multiply(lowerWorld).normalize();
      }
    }

    const conf = Math.min(s.visibility, e?.visibility ?? w?.visibility ?? 0.5);
    return {
      upper: toQuaternionValue(upperQuat),
      ...(lowerQuat ? { lower: toQuaternionValue(lowerQuat) } : {}),
      confidence: conf,
      partial,
    };
  };

  const left = solveArm(leftIndices[0], leftIndices[1], leftIndices[2]);
  const right = solveArm(rightIndices[0], rightIndices[1], rightIndices[2]);

  let spine: QuaternionValue | undefined;
  const sL = visible(11);
  const sR = visible(12);
  const hL = visible(23, 0.35);
  const hR = visible(24, 0.35);
  if (sL && sR && hL && hR) {
    const sMid = landmarkToDirSpace(sL, options.mirrorX)
      .add(landmarkToDirSpace(sR, options.mirrorX))
      .multiplyScalar(0.5);
    const hMid = landmarkToDirSpace(hL, options.mirrorX)
      .add(landmarkToDirSpace(hR, options.mirrorX))
      .multiplyScalar(0.5);
    const spineDir = sMid.sub(hMid);
    if (spineDir.lengthSq() > 1e-5) {
      spineDir.normalize();
      const rawSpine = new Quaternion().setFromUnitVectors(REST_UP, spineDir);
      const clamped = new Quaternion().slerp(rawSpine, 0.35).normalize();
      spine = toQuaternionValue(clamped);
    }
  }

  return {
    timestamp: frame.timestamp,
    ...(spine ? { spine } : {}),
    ...(left.upper ? { upperArmLeft: left.upper } : {}),
    ...(left.lower ? { lowerArmLeft: left.lower } : {}),
    ...(right.upper ? { upperArmRight: right.upper } : {}),
    ...(right.lower ? { lowerArmRight: right.lower } : {}),
    leftConfidence: left.confidence,
    rightConfidence: right.confidence,
    partialLeft: left.partial,
    partialRight: right.partial,
  };
}

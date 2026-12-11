import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { clampFacialWeights, clampLookAt } from './facial-expressions';
import type { FacialChannel, FacialWeights, LookAtAngles } from './facial-expression.model';
import type {
  FaceBlendshapeScore,
  FaceRetargetingSensitivity,
  FaceTrackingSample,
  FaceTrackingState,
  RetargetedFacePose,
} from './face-retargeting.model';
import { DEFAULT_FACE_RETARGETING_SENSITIVITY, FACE_CHANNELS } from './face-retargeting.model';

type FaceCategoryMap = Readonly<Partial<Record<FacialChannel, readonly string[]>>>;
export const FACE_BLENDSHAPE_MAP: FaceCategoryMap = {
  blinkLeft: ['eyeBlinkLeft'],
  blinkRight: ['eyeBlinkRight'],
  smile: ['mouthSmileLeft', 'mouthSmileRight'],
  frown: ['mouthFrownLeft', 'mouthFrownRight'],
  surprised: ['browInnerUp', 'eyeWideLeft', 'eyeWideRight'],
  browUp: ['browInnerUp', 'browOuterUpLeft', 'browOuterUpRight'],
  browDown: ['browDownLeft', 'browDownRight'],
  jawOpen: ['jawOpen'],
  mouthPucker: ['mouthPucker'],
  mouthOpen: ['mouthOpen'],
  mouthFunnel: ['mouthFunnel'],
  mouthStretch: ['mouthStretchLeft', 'mouthStretchRight'],
  mouthSmileLeft: ['mouthSmileLeft'],
  mouthSmileRight: ['mouthSmileRight'],
  visemeAa: ['mouthOpen'],
  visemeIh: ['mouthStretchLeft', 'mouthStretchRight'],
  visemeOu: ['mouthFunnel'],
  visemeEe: ['mouthSmileLeft', 'mouthSmileRight'],
  visemeOh: ['mouthLowerDownLeft', 'mouthLowerDownRight'],
};

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));
const identityRotation = (): Quaternion => new Quaternion();

export function validateFaceTransformationMatrix(values: readonly number[]): readonly string[] {
  const issues: string[] = [];
  if (values.length !== 16) return ['Facial transformation matrix must contain 16 values.'];
  if (!values.every(Number.isFinite))
    return ['Facial transformation matrix values must be finite.'];
  const matrix = new Matrix4().fromArray([...values]);
  if (Math.abs(matrix.determinant()) < 1e-6)
    issues.push('Facial transformation matrix must be invertible.');
  const position = new Vector3();
  const rotation = new Quaternion();
  const scale = new Vector3();
  matrix.decompose(position, rotation, scale);
  if (![scale.x, scale.y, scale.z].every((value) => value >= 0.25 && value <= 4))
    issues.push('Facial transformation scale must stay between 0.25 and 4.');
  if (Math.abs(rotation.length() - 1) > 1e-3)
    issues.push('Facial transformation rotation must be a unit quaternion.');
  return issues;
}

export function facialRotationFromMatrix(values: readonly number[]): Quaternion | undefined {
  if (validateFaceTransformationMatrix(values).length) return undefined;
  const position = new Vector3();
  const rotation = new Quaternion();
  const scale = new Vector3();
  new Matrix4().fromArray([...values]).decompose(position, rotation, scale);
  return rotation.normalize();
}

function validateCategories(categories: readonly FaceBlendshapeScore[]): readonly string[] {
  const issues: string[] = [];
  const seen = new Set<string>();
  for (const category of categories) {
    if (!category.categoryName.trim()) issues.push('Face category name must not be empty.');
    if (!Number.isFinite(category.score) || category.score < 0 || category.score > 1)
      issues.push(`Face category ${category.categoryName} score must be in [0, 1].`);
    if (seen.has(category.categoryName))
      issues.push(`Duplicate face category ${category.categoryName}.`);
    seen.add(category.categoryName);
  }
  return issues;
}

function categoryLookup(categories: readonly FaceBlendshapeScore[]): Map<string, number> {
  return new Map(categories.map(({ categoryName, score }) => [categoryName, score]));
}

function mappedWeights(
  categories: readonly FaceBlendshapeScore[],
  baseline: ReadonlyMap<string, number>,
  sensitivity: number,
): FacialWeights {
  const scores = categoryLookup(categories);
  const weights: Partial<Record<FacialChannel, number>> = {};
  for (const channel of FACE_CHANNELS) {
    const names = FACE_BLENDSHAPE_MAP[channel] ?? [];
    const available = names.filter((name) => scores.has(name));
    if (!available.length) continue;
    const value =
      available.reduce(
        (sum, name) => sum + Math.max(0, (scores.get(name) ?? 0) - (baseline.get(name) ?? 0)),
        0,
      ) / available.length;
    weights[channel] = clamp(value * sensitivity, 0, 1);
  }
  return clampFacialWeights(weights);
}

function interpolateWeights(
  previous: FacialWeights,
  target: FacialWeights,
  alpha: number,
): FacialWeights {
  const output: Partial<Record<FacialChannel, number>> = {};
  for (const channel of FACE_CHANNELS) {
    const from = previous[channel] ?? 0;
    const to = target[channel] ?? 0;
    output[channel] = from + (to - from) * alpha;
  }
  return clampFacialWeights(output);
}

function faceLookAt(categories: readonly FaceBlendshapeScore[]): LookAtAngles {
  const scores = categoryLookup(categories);
  const average = (names: readonly string[]): number => {
    const values = names.flatMap((name) => (scores.has(name) ? [scores.get(name) ?? 0] : []));
    return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
  };
  const horizontal =
    average(['eyeLookOutLeft', 'eyeLookInRight']) - average(['eyeLookInLeft', 'eyeLookOutRight']);
  const vertical =
    average(['eyeLookUpLeft', 'eyeLookUpRight']) - average(['eyeLookDownLeft', 'eyeLookDownRight']);
  return clampLookAt(horizontal * 0.35, vertical * 0.3);
}

function quaternionAngle(rotation: Quaternion): number {
  return 2 * Math.acos(clamp(Math.abs(rotation.w), -1, 1));
}

export class FaceRetargetingSession {
  private neutralCategories = new Map<string, number>();
  private neutralHeadRotation: Quaternion | undefined;
  private previous: RetargetedFacePose | undefined;
  private lastSeenSeconds: number | undefined;
  private previousTimeSeconds: number | undefined;
  private state: FaceTrackingState = 'lost';
  private sensitivity: FaceRetargetingSensitivity = DEFAULT_FACE_RETARGETING_SENSITIVITY;

  setSensitivity(sensitivity: FaceRetargetingSensitivity): void {
    const fields = Object.values(sensitivity);
    if (
      !fields.every(Number.isFinite) ||
      sensitivity.expressions < 0 ||
      sensitivity.expressions > 2 ||
      sensitivity.headRotation < 0 ||
      sensitivity.headRotation > 2 ||
      sensitivity.smoothingSeconds < 0.01 ||
      sensitivity.smoothingSeconds > 1 ||
      sensitivity.holdSeconds < 0.05 ||
      sensitivity.holdSeconds > 1
    )
      throw new RangeError('Face retargeting sensitivity is outside its supported limits.');
    this.sensitivity = { ...sensitivity };
  }

  calibrateNeutral(sample: FaceTrackingSample): boolean {
    if (validateCategories(sample.blendshapes).length) return false;
    if (sample.transformationMatrix) {
      const rotation = facialRotationFromMatrix(sample.transformationMatrix);
      if (!rotation) return false;
      this.neutralHeadRotation = rotation;
    }
    this.neutralCategories = categoryLookup(sample.blendshapes);
    return true;
  }

  update(
    sample: FaceTrackingSample | undefined,
    timestamp: number,
  ): RetargetedFacePose | undefined {
    if (!Number.isFinite(timestamp) || timestamp < 0) return undefined;
    const now = timestamp / 1000;
    if (!sample) return this.lost(now, timestamp);
    if (
      !Number.isFinite(sample.timestamp) ||
      sample.timestamp < 0 ||
      !Number.isFinite(sample.inferenceMs) ||
      sample.inferenceMs < 0 ||
      validateCategories(sample.blendshapes).length
    )
      return undefined;
    let measuredRotation: Quaternion | undefined;
    if (sample.transformationMatrix) {
      measuredRotation = facialRotationFromMatrix(sample.transformationMatrix);
      if (!measuredRotation) return undefined;
    }
    const targetHead =
      this.neutralHeadRotation && measuredRotation
        ? this.neutralHeadRotation.clone().invert().multiply(measuredRotation).normalize()
        : (measuredRotation ?? identityRotation());
    const delta =
      this.previousTimeSeconds === undefined ? 0 : clamp(now - this.previousTimeSeconds, 0, 0.25);
    const alpha = this.previous ? 1 - Math.exp(-delta / this.sensitivity.smoothingSeconds) : 1;
    const targetWeights = mappedWeights(
      sample.blendshapes,
      this.neutralCategories,
      this.sensitivity.expressions,
    );
    const previousRotation = this.previous?.headRotation;
    const priorQuaternion = previousRotation
      ? new Quaternion(
          previousRotation.x,
          previousRotation.y,
          previousRotation.z,
          previousRotation.w,
        )
      : identityRotation();
    const smoothedRotation = priorQuaternion.slerp(targetHead, alpha).normalize();
    const euler = new Euler().setFromQuaternion(smoothedRotation, 'YXZ');
    const previousWeights = this.previous?.weights ?? {};
    const lookAt = faceLookAt(sample.blendshapes);
    const retargetingState: FaceTrackingState =
      !this.previous || this.state === 'tracking' ? 'tracking' : 'reacquiring';
    const pose: RetargetedFacePose = {
      timestamp: sample.timestamp,
      state: retargetingState,
      weights: interpolateWeights(previousWeights, targetWeights, alpha),
      lookAt: clampLookAt(lookAt.yawRadians, lookAt.pitchRadians),
      headRotation: {
        x: smoothedRotation.x,
        y: smoothedRotation.y,
        z: smoothedRotation.z,
        w: smoothedRotation.w,
      },
      categoryCount: sample.blendshapes.length,
    };
    this.previous = pose;
    this.previousTimeSeconds = now;
    this.lastSeenSeconds = now;
    this.state = 'tracking';
    return { ...pose, lookAt: clampLookAt(euler.y, euler.x) };
  }

  reset(): void {
    this.previous = undefined;
    this.previousTimeSeconds = undefined;
    this.lastSeenSeconds = undefined;
    this.state = 'lost';
  }

  private lost(now: number, timestamp: number): RetargetedFacePose | undefined {
    if (!this.previous) return undefined;
    const lostSeconds = now - (this.lastSeenSeconds ?? now);
    if (lostSeconds < this.sensitivity.holdSeconds) {
      this.state = 'lost';
      const held = { ...this.previous, timestamp, state: 'lost' as const };
      this.previous = held;
      this.previousTimeSeconds = now;
      return held;
    }
    const delta = clamp(now - (this.previousTimeSeconds ?? now), 0, 0.25);
    const alpha = 1 - Math.exp(-delta / this.sensitivity.smoothingSeconds);
    const neutralWeights = clampFacialWeights({});
    const weights = interpolateWeights(this.previous.weights, neutralWeights, alpha);
    const prior = this.previous.headRotation;
    const rotation = new Quaternion(prior.x, prior.y, prior.z, prior.w)
      .slerp(identityRotation(), alpha)
      .normalize();
    const euler = new Euler().setFromQuaternion(rotation, 'YXZ');
    const state: FaceTrackingState =
      FACE_CHANNELS.every((channel) => (weights[channel] ?? 0) < 0.02) &&
      quaternionAngle(rotation) < 0.02
        ? 'lost'
        : 'reacquiring';
    const pose: RetargetedFacePose = {
      timestamp,
      state,
      weights,
      lookAt: clampLookAt(euler.y, euler.x),
      headRotation: { x: rotation.x, y: rotation.y, z: rotation.z, w: rotation.w },
      categoryCount: 0,
    };
    this.previous = pose;
    this.previousTimeSeconds = now;
    this.state = state;
    return pose;
  }
}

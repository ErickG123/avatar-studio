import type {
  FingerId,
  HandJointPose,
  HandPosePreset,
  HandRigDefinition,
  HandSide,
  SkinWeightSet,
} from './hand-rigging.model';

export const FINGER_IDS: readonly FingerId[] = ['thumb', 'index', 'middle', 'ring', 'little'];

export function createHandRig(side: HandSide): HandRigDefinition {
  return {
    side,
    fingers: FINGER_IDS,
    jointsPerFinger: 3,
    curlLimitRadians: Math.PI * 0.78,
    thumbOppositionRadians: side === 'left' ? -0.62 : 0.62,
  };
}

function angleFor(preset: HandPosePreset, finger: FingerId, joint: 0 | 1 | 2): number {
  const values: Record<HandPosePreset, Record<FingerId, number>> = {
    neutral: { thumb: 0.08, index: 0.04, middle: 0.04, ring: 0.04, little: 0.04 },
    open: { thumb: 0.02, index: 0, middle: 0, ring: 0, little: 0 },
    fist: { thumb: 0.62, index: 0.72, middle: 0.74, ring: 0.72, little: 0.68 },
    pinch: { thumb: 0.58, index: 0.52, middle: 0.08, ring: 0.08, little: 0.08 },
    point: { thumb: 0.4, index: 0, middle: 0.68, ring: 0.68, little: 0.68 },
    vSign: { thumb: 0.55, index: 0, middle: 0, ring: 0.72, little: 0.72 },
  };
  const multiplier = joint === 0 ? 0.72 : joint === 1 ? 1 : 0.78;
  return values[preset][finger] * multiplier;
}

export function createHandPose(side: HandSide, preset: HandPosePreset): readonly HandJointPose[] {
  return FINGER_IDS.flatMap((finger) =>
    ([0, 1, 2] as const).map((joint) => ({
      side,
      finger,
      joint,
      curlRadians: angleFor(preset, finger, joint),
      spreadRadians:
        finger === 'thumb'
          ? side === 'left'
            ? -0.25
            : 0.25
          : finger === 'little'
            ? side === 'left'
              ? -0.12
              : 0.12
            : 0,
    })),
  );
}

export function setFingerCurl(
  pose: readonly HandJointPose[],
  finger: FingerId,
  curlRadians: number,
  max = Math.PI * 0.78,
): readonly HandJointPose[] {
  if (!Number.isFinite(curlRadians) || curlRadians < 0 || curlRadians > max)
    throw new RangeError('Finger curl must be finite and inside the configured anatomical range.');
  return pose.map((joint) => (joint.finger === finger ? { ...joint, curlRadians } : joint));
}

export function createNormalizedSkinWeights(
  distances: readonly number[],
  influenceCount = 4,
): SkinWeightSet {
  if (
    distances.length === 0 ||
    !Number.isInteger(influenceCount) ||
    influenceCount < 1 ||
    influenceCount > 4 ||
    distances.some((distance) => !Number.isFinite(distance) || distance < 0)
  ) {
    throw new RangeError(
      'Skin weights need finite non-negative distances and one to four influences.',
    );
  }
  const nearest = distances
    .map((distance, index) => ({ index, weight: 1 / Math.max(distance, 1e-4) ** 2 }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, influenceCount);
  const total = nearest.reduce((sum, item) => sum + item.weight, 0);
  const indices: [number, number, number, number] = [0, 0, 0, 0];
  const weights: [number, number, number, number] = [0, 0, 0, 0];
  nearest.forEach((item, i) => {
    indices[i] = item.index;
    weights[i] = item.weight / total;
  });
  return { indices, weights };
}

export function validateHandPose(
  pose: readonly HandJointPose[],
  maxCurl = Math.PI * 0.78,
): readonly string[] {
  const issues: string[] = [];
  if (pose.length !== 15) issues.push('A hand pose must contain exactly 15 finger joints.');
  const keys = new Set<string>();
  for (const joint of pose) {
    const key = `${joint.side}:${joint.finger}:${joint.joint}`;
    if (keys.has(key)) issues.push(`Duplicate hand joint ${key}.`);
    keys.add(key);
    if (
      !Number.isFinite(joint.curlRadians) ||
      joint.curlRadians < 0 ||
      joint.curlRadians > maxCurl ||
      !Number.isFinite(joint.spreadRadians)
    )
      issues.push(`Invalid joint limits for ${key}.`);
  }
  return issues;
}

export const HAND_POSE_PRESETS: readonly HandPosePreset[] = [
  'neutral',
  'open',
  'fist',
  'pinch',
  'point',
  'vSign',
];

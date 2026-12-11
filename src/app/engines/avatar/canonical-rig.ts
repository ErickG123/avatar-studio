import type {
  AvatarRig,
  BoneDefinition,
  BoneId,
  BonePose,
  BoneLocalAxes,
  CoordinateConvention,
} from './avatar.model';
import { CANONICAL_COORDINATES } from './avatar.model';

const identity = { x: 0, y: 0, z: 0, w: 1 } as const;
const limits = {
  minDegrees: { x: -180, y: -180, z: -180 },
  maxDegrees: { x: 180, y: 180, z: 180 },
} as const;
const localAxes = (x: number, y: number, z: number): BoneLocalAxes => {
  const longitudinal =
    Math.abs(x) > Math.abs(y) && Math.abs(x) > Math.abs(z)
      ? { x: Math.sign(x), y: 0, z: 0 }
      : Math.abs(z) > Math.abs(y)
        ? { x: 0, y: 0, z: Math.sign(z) }
        : { x: 0, y: Math.sign(y) || 1, z: 0 };
  return {
    longitudinal,
    flexion: { x: 0, y: 0, z: 1 },
    abduction: { x: 0, y: 1, z: 0 },
    twist: longitudinal,
  };
};
const bone = (
  id: BoneId,
  parentId: BoneId | null,
  x: number,
  y: number,
  z = 0,
  optional = false,
): BoneDefinition => ({
  id,
  parentId,
  restPose: { position: { x, y, z }, rotation: identity },
  localAxes: localAxes(x, y, z),
  rotationLimits: limits,
  optional,
});

export function createCanonicalRig(
  coordinates: CoordinateConvention = CANONICAL_COORDINATES,
): AvatarRig {
  const bones: BoneDefinition[] = [
    bone('root', null, 0, 0, 0),
    bone('hips', 'root', 0, 0.9),
    bone('spine', 'hips', 0, 0.24),
    bone('chest', 'spine', 0, 0.3),
    bone('neck', 'chest', 0, 0.2),
    bone('head', 'neck', 0, 0.17),
    bone('clavicleLeft', 'chest', -0.12, 0.14),
    bone('upperArmLeft', 'clavicleLeft', -0.16, 0),
    bone('lowerArmLeft', 'upperArmLeft', -0.27, 0),
    bone('handLeft', 'lowerArmLeft', -0.24, 0),
    bone('clavicleRight', 'chest', 0.12, 0.14),
    bone('upperArmRight', 'clavicleRight', 0.16, 0),
    bone('lowerArmRight', 'upperArmRight', 0.27, 0),
    bone('handRight', 'lowerArmRight', 0.24, 0),
    bone('thighLeft', 'hips', -0.12, -0.08),
    bone('shinLeft', 'thighLeft', 0, -0.42),
    bone('footLeft', 'shinLeft', 0, -0.4, 0.04),
    bone('toeLeft', 'footLeft', 0, 0, 0.14),
    bone('thighRight', 'hips', 0.12, -0.08),
    bone('shinRight', 'thighRight', 0, -0.42),
    bone('footRight', 'shinRight', 0, -0.4, 0.04),
    bone('toeRight', 'footRight', 0, 0, 0.14),
    bone('thumbMetacarpalLeft', 'handLeft', -0.035, -0.005, 0.035),
    bone('thumbProximalLeft', 'thumbMetacarpalLeft', -0.045, 0, 0),
    bone('thumbDistalLeft', 'thumbProximalLeft', -0.04, 0, 0),
    bone('indexProximalLeft', 'handLeft', -0.055, 0, 0.025),
    bone('indexIntermediateLeft', 'indexProximalLeft', -0.055, 0, 0),
    bone('indexDistalLeft', 'indexIntermediateLeft', -0.04, 0, 0),
    bone('middleProximalLeft', 'handLeft', -0.018, 0, 0.035),
    bone('middleIntermediateLeft', 'middleProximalLeft', -0.065, 0, 0),
    bone('middleDistalLeft', 'middleIntermediateLeft', -0.045, 0, 0),
    bone('ringProximalLeft', 'handLeft', 0.018, 0, 0.03),
    bone('ringIntermediateLeft', 'ringProximalLeft', -0.058, 0, 0),
    bone('ringDistalLeft', 'ringIntermediateLeft', -0.04, 0, 0),
    bone('littleProximalLeft', 'handLeft', 0.05, 0, 0.02),
    bone('littleIntermediateLeft', 'littleProximalLeft', -0.045, 0, 0),
    bone('littleDistalLeft', 'littleIntermediateLeft', -0.033, 0, 0),
    bone('thumbMetacarpalRight', 'handRight', 0.035, -0.005, 0.035),
    bone('thumbProximalRight', 'thumbMetacarpalRight', 0.045, 0, 0),
    bone('thumbDistalRight', 'thumbProximalRight', 0.04, 0, 0),
    bone('indexProximalRight', 'handRight', 0.055, 0, 0.025),
    bone('indexIntermediateRight', 'indexProximalRight', 0.055, 0, 0),
    bone('indexDistalRight', 'indexIntermediateRight', 0.04, 0, 0),
    bone('middleProximalRight', 'handRight', 0.018, 0, 0.035),
    bone('middleIntermediateRight', 'middleProximalRight', 0.065, 0, 0),
    bone('middleDistalRight', 'middleIntermediateRight', 0.045, 0, 0),
    bone('ringProximalRight', 'handRight', -0.018, 0, 0.03),
    bone('ringIntermediateRight', 'ringProximalRight', 0.058, 0, 0),
    bone('ringDistalRight', 'ringIntermediateRight', 0.04, 0, 0),
    bone('littleProximalRight', 'handRight', -0.05, 0, 0.02),
    bone('littleIntermediateRight', 'littleProximalRight', 0.045, 0, 0),
    bone('littleDistalRight', 'littleIntermediateRight', 0.033, 0, 0),
    bone('eyeLeft', 'head', -0.04, 0.045, 0.075, true),
    bone('eyeRight', 'head', 0.04, 0.045, 0.075, true),
    bone('jaw', 'head', 0, -0.055, 0.045, true),
  ];
  return {
    id: 'avatarforge-humanoid-v1',
    coordinateConvention: coordinates,
    bones,
    capabilities: { body: true, hands: true, fingers: true, face: true, expressions: true },
  };
}

export function createNeutralPose(rig: AvatarRig): Readonly<Partial<Record<BoneId, BonePose>>> {
  const pose: Partial<Record<BoneId, BonePose>> = {};
  for (const { id, restPose } of rig.bones) {
    pose[id] = { position: { ...restPose.position }, rotation: { ...restPose.rotation } };
  }
  return pose;
}

const mirroredPairs: Partial<Record<BoneId, BoneId>> = {
  clavicleLeft: 'clavicleRight',
  clavicleRight: 'clavicleLeft',
  upperArmLeft: 'upperArmRight',
  upperArmRight: 'upperArmLeft',
  lowerArmLeft: 'lowerArmRight',
  lowerArmRight: 'lowerArmLeft',
  handLeft: 'handRight',
  handRight: 'handLeft',
  thighLeft: 'thighRight',
  thighRight: 'thighLeft',
  shinLeft: 'shinRight',
  shinRight: 'shinLeft',
  footLeft: 'footRight',
  footRight: 'footLeft',
  toeLeft: 'toeRight',
  toeRight: 'toeLeft',
  thumbMetacarpalLeft: 'thumbMetacarpalRight',
  thumbMetacarpalRight: 'thumbMetacarpalLeft',
  thumbProximalLeft: 'thumbProximalRight',
  thumbProximalRight: 'thumbProximalLeft',
  thumbDistalLeft: 'thumbDistalRight',
  thumbDistalRight: 'thumbDistalLeft',
  indexProximalLeft: 'indexProximalRight',
  indexProximalRight: 'indexProximalLeft',
  indexIntermediateLeft: 'indexIntermediateRight',
  indexIntermediateRight: 'indexIntermediateLeft',
  indexDistalLeft: 'indexDistalRight',
  indexDistalRight: 'indexDistalLeft',
  middleProximalLeft: 'middleProximalRight',
  middleProximalRight: 'middleProximalLeft',
  middleIntermediateLeft: 'middleIntermediateRight',
  middleIntermediateRight: 'middleIntermediateLeft',
  middleDistalLeft: 'middleDistalRight',
  middleDistalRight: 'middleDistalLeft',
  ringProximalLeft: 'ringProximalRight',
  ringProximalRight: 'ringProximalLeft',
  ringIntermediateLeft: 'ringIntermediateRight',
  ringIntermediateRight: 'ringIntermediateLeft',
  ringDistalLeft: 'ringDistalRight',
  ringDistalRight: 'ringDistalLeft',
  littleProximalLeft: 'littleProximalRight',
  littleProximalRight: 'littleProximalLeft',
  littleIntermediateLeft: 'littleIntermediateRight',
  littleIntermediateRight: 'littleIntermediateLeft',
  littleDistalLeft: 'littleDistalRight',
  littleDistalRight: 'littleDistalLeft',
  eyeLeft: 'eyeRight',
  eyeRight: 'eyeLeft',
};

export function mirrorBoneId(id: BoneId): BoneId {
  return mirroredPairs[id] ?? id;
}

export function validateRig(rig: AvatarRig): readonly string[] {
  const issues: string[] = [];
  const byId = new Map<BoneId, BoneDefinition>();
  for (const definition of rig.bones) {
    if (byId.has(definition.id)) issues.push(`Duplicate bone id: ${definition.id}`);
    byId.set(definition.id, definition);
    const values = [
      ...Object.values(definition.restPose.position),
      ...Object.values(definition.restPose.rotation),
      ...Object.values(definition.localAxes.longitudinal),
      ...Object.values(definition.localAxes.flexion),
      ...Object.values(definition.localAxes.abduction),
      ...Object.values(definition.localAxes.twist),
      ...Object.values(definition.rotationLimits.minDegrees),
      ...Object.values(definition.rotationLimits.maxDegrees),
    ];
    if (!values.every(Number.isFinite))
      issues.push(`Non-finite transform or limit: ${definition.id}`);
    const rotationLength = Math.hypot(...Object.values(definition.restPose.rotation));
    if (Math.abs(rotationLength - 1) > 1e-3)
      issues.push(`Rest rotation must be a unit quaternion: ${definition.id}`);
    for (const axis of ['x', 'y', 'z'] as const) {
      if (definition.rotationLimits.minDegrees[axis] > definition.rotationLimits.maxDegrees[axis])
        issues.push(`Invalid rotation limits on ${axis}: ${definition.id}`);
    }
    const localAxes = [
      ['longitudinal', definition.localAxes.longitudinal],
      ['flexion', definition.localAxes.flexion],
      ['abduction', definition.localAxes.abduction],
      ['twist', definition.localAxes.twist],
    ] as const;
    for (const [axisName, axis] of localAxes) {
      if (Math.abs(Math.hypot(axis.x, axis.y, axis.z) - 1) > 1e-3)
        issues.push(`Local axis ${axisName} must be a unit vector: ${definition.id}`);
    }
    if (definition.parentId === definition.id)
      issues.push(`Bone cannot parent itself: ${definition.id}`);
  }
  const roots = rig.bones.filter(({ parentId }) => parentId === null);
  if (roots.length !== 1) issues.push(`Rig must have exactly one root; found ${roots.length}`);
  for (const definition of rig.bones)
    if (definition.parentId && !byId.has(definition.parentId))
      issues.push(`Missing parent ${definition.parentId} for ${definition.id}`);
  for (const definition of rig.bones) {
    const visited = new Set<BoneId>();
    let current: BoneDefinition | undefined = definition;
    while (current) {
      if (visited.has(current.id)) {
        issues.push(`Parent cycle involving ${current.id}`);
        break;
      }
      visited.add(current.id);
      current = current.parentId ? byId.get(current.parentId) : undefined;
    }
  }
  if (
    rig.coordinateConvention.units !== 'meters' ||
    rig.coordinateConvention.upAxis !== 'Y' ||
    rig.coordinateConvention.forwardAxis !== '+Z'
  )
    issues.push('Canonical rig convention must use meters, Y-up and +Z forward.');
  return [...new Set(issues)];
}

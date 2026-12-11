import { Matrix4, Quaternion, Vector3 } from 'three';
import type { HandTrackingFrame, TrackedHand } from '../tracking/hand-tracking.model';
import type { BoneId } from './avatar.model';
import { createCanonicalRig } from './canonical-rig';
import { createHandPose, FINGER_IDS } from './hand-rigging';
import type { HandJointPose, HandSide } from './hand-rigging.model';
import type {
  HandRetargetingState,
  RetargetedHandPose,
  RetargetingSensitivity,
} from './hand-retargeting.model';
import { DEFAULT_RETARGETING_SENSITIVITY } from './hand-retargeting.model';

const MAX_CURL = Math.PI * 0.78;
const MAX_SPREAD = Math.PI / 5;
const MAX_WRIST_DELTA = Math.PI * 0.72;
const RIG = createCanonicalRig();
const FINGER_BONES = {
  thumb: {
    left: ['thumbMetacarpalLeft', 'thumbProximalLeft', 'thumbDistalLeft'],
    right: ['thumbMetacarpalRight', 'thumbProximalRight', 'thumbDistalRight'],
  },
  index: {
    left: ['indexProximalLeft', 'indexIntermediateLeft', 'indexDistalLeft'],
    right: ['indexProximalRight', 'indexIntermediateRight', 'indexDistalRight'],
  },
  middle: {
    left: ['middleProximalLeft', 'middleIntermediateLeft', 'middleDistalLeft'],
    right: ['middleProximalRight', 'middleIntermediateRight', 'middleDistalRight'],
  },
  ring: {
    left: ['ringProximalLeft', 'ringIntermediateLeft', 'ringDistalLeft'],
    right: ['ringProximalRight', 'ringIntermediateRight', 'ringDistalRight'],
  },
  little: {
    left: ['littleProximalLeft', 'littleIntermediateLeft', 'littleDistalLeft'],
    right: ['littleProximalRight', 'littleIntermediateRight', 'littleDistalRight'],
  },
} as const satisfies Record<string, Record<HandSide, readonly BoneId[]>>;
const CHAINS = {
  thumb: [1, 2, 3, 4],
  index: [5, 6, 7, 8],
  middle: [9, 10, 11, 12],
  ring: [13, 14, 15, 16],
  little: [17, 18, 19, 20],
} as const;
const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));
const finite = (value: number): boolean => Number.isFinite(value);

function point(hand: TrackedHand, index: number): Vector3 {
  const value = hand.worldLandmarks[index];
  if (!value || ![value.x, value.y, value.z].every(finite))
    throw new RangeError('Hand world landmarks are invalid.');
  return new Vector3(value.x, value.y, value.z);
}

function unit(vector: Vector3): Vector3 | undefined {
  if (!finite(vector.lengthSq()) || vector.lengthSq() < 1e-8) return undefined;
  return vector.normalize();
}

function palmOrientation(hand: TrackedHand): Quaternion | undefined {
  const wrist = point(hand, 0);
  const indexMcp = point(hand, 5);
  const middleMcp = point(hand, 9);
  const littleMcp = point(hand, 17);
  const longitudinal = unit(middleMcp.clone().sub(wrist));
  if (!longitudinal) return undefined;
  const across = unit(littleMcp.clone().sub(indexMcp));
  if (!across) return undefined;
  let normal = unit(longitudinal.clone().cross(across));
  if (!normal) return undefined;
  if (hand.handedness === 'Left') normal = normal.negate();
  const correctedAcross = unit(normal.clone().cross(longitudinal));
  if (!correctedAcross) return undefined;
  const basis = new Matrix4().makeBasis(correctedAcross, longitudinal, normal);
  return new Quaternion().setFromRotationMatrix(basis).normalize();
}

function angleBetween(first: Vector3, second: Vector3): number | undefined {
  const a = unit(first.clone());
  const b = unit(second.clone());
  if (!a || !b) return undefined;
  return Math.acos(clamp(a.dot(b), -1, 1));
}

function measure(hand: TrackedHand): { wrist: Quaternion; joints: HandJointPose[] } | undefined {
  const wrist = palmOrientation(hand);
  if (!wrist) return undefined;
  const palmCenter = point(hand, 5).add(point(hand, 17)).multiplyScalar(0.5);
  const palmForward = unit(point(hand, 9).sub(point(hand, 0)));
  const palmAcross = unit(point(hand, 17).sub(point(hand, 5)));
  if (!palmForward || !palmAcross) return undefined;
  const joints = FINGER_IDS.flatMap((finger): HandJointPose[] => {
    const chain = CHAINS[finger];
    const nodes = [point(hand, 0), ...chain.map((index) => point(hand, index))];
    return ([0, 1, 2] as const).map((joint) => {
      const centerIndex = joint + 1;
      const bend = angleBetween(
        nodes[centerIndex].clone().sub(nodes[centerIndex - 1]),
        nodes[centerIndex + 1].clone().sub(nodes[centerIndex]),
      );
      const mcpDirection = unit(point(hand, chain[0]).sub(palmCenter));
      const spread = mcpDirection
        ? Math.atan2(mcpDirection.dot(palmAcross), mcpDirection.dot(palmForward))
        : 0;
      return {
        side: hand.handedness === 'Left' ? 'left' : 'right',
        finger,
        joint,
        curlRadians: bend ?? 0,
        spreadRadians: joint === 0 ? spread : 0,
      };
    });
  });
  if (joints.some((joint) => !finite(joint.curlRadians) || !finite(joint.spreadRadians)))
    return undefined;
  return { wrist, joints };
}

function tryMeasure(hand: TrackedHand): ReturnType<typeof measure> {
  try {
    return measure(hand);
  } catch {
    return undefined;
  }
}

function slerp(a: Quaternion, b: Quaternion, alpha: number): Quaternion {
  return a.clone().slerp(b, alpha).normalize();
}

function quaternionValue(value: Quaternion): { x: number; y: number; z: number; w: number } {
  return { x: value.x, y: value.y, z: value.z, w: value.w };
}

function boneRest(boneId: BoneId): Quaternion {
  const bone = RIG.bones.find((candidate) => candidate.id === boneId);
  if (!bone) throw new Error(`Missing canonical hand bone: ${boneId}`);
  return new Quaternion(
    bone.restPose.rotation.x,
    bone.restPose.rotation.y,
    bone.restPose.rotation.z,
    bone.restPose.rotation.w,
  );
}

function localFingerRotation(boneId: BoneId, curl: number, spread: number): Quaternion {
  const bone = RIG.bones.find((candidate) => candidate.id === boneId);
  if (!bone) throw new Error(`Missing canonical hand bone: ${boneId}`);
  const abductionAxis = new Vector3(
    bone.localAxes.abduction.x,
    bone.localAxes.abduction.y,
    bone.localAxes.abduction.z,
  );
  const flexionAxis = new Vector3(
    bone.localAxes.flexion.x,
    bone.localAxes.flexion.y,
    bone.localAxes.flexion.z,
  );
  return boneRest(boneId)
    .multiply(new Quaternion().setFromAxisAngle(abductionAxis, spread))
    .multiply(new Quaternion().setFromAxisAngle(flexionAxis, curl))
    .normalize();
}

function restWorldRotation(boneId: BoneId): Quaternion {
  const bone = RIG.bones.find((candidate) => candidate.id === boneId);
  if (!bone) throw new Error(`Missing canonical hand bone: ${boneId}`);
  const local = boneRest(boneId);
  return bone.parentId ? restWorldRotation(bone.parentId).multiply(local) : local;
}

export class HandRetargetingSession {
  private neutralBySide = new Map<HandSide, readonly number[]>();
  private neutralWristBySide = new Map<HandSide, Quaternion>();
  private previousBySide = new Map<HandSide, { timestamp: number; pose: RetargetedHandPose }>();
  private lastSeenBySide = new Map<HandSide, number>();
  private stateBySide = new Map<HandSide, HandRetargetingState>();
  private sensitivity: RetargetingSensitivity = DEFAULT_RETARGETING_SENSITIVITY;

  setSensitivity(sensitivity: RetargetingSensitivity): void {
    const values = Object.values(sensitivity);
    if (
      !values.every(finite) ||
      sensitivity.fingerCurl < 0 ||
      sensitivity.fingerCurl > 2 ||
      sensitivity.fingerSpread < 0 ||
      sensitivity.fingerSpread > 2 ||
      sensitivity.wrist < 0 ||
      sensitivity.wrist > 2 ||
      sensitivity.smoothingSeconds < 0 ||
      sensitivity.smoothingSeconds > 1 ||
      sensitivity.holdSeconds < 0 ||
      sensitivity.holdSeconds > 1
    ) {
      throw new RangeError('Retargeting sensitivity is outside its supported limits.');
    }
    this.sensitivity = { ...sensitivity };
  }

  calibrateNeutral(hand: TrackedHand): boolean {
    const measured = tryMeasure(hand);
    if (!measured) return false;
    const side: HandSide = hand.handedness === 'Left' ? 'left' : 'right';
    this.neutralBySide.set(
      side,
      measured.joints.map((joint) => joint.curlRadians),
    );
    this.neutralWristBySide.set(side, measured.wrist.clone());
    return true;
  }

  update(frame: HandTrackingFrame): readonly RetargetedHandPose[] {
    if (!Number.isFinite(frame.timestamp) || frame.timestamp < 0) return [];
    const now = frame.timestamp / 1000;
    const present = new Set<HandSide>();
    const outputs: RetargetedHandPose[] = [];
    for (const hand of frame.hands) {
      const side: HandSide = hand.handedness === 'Left' ? 'left' : 'right';
      present.add(side);
      const measured = tryMeasure(hand);
      if (!measured) {
        const lost = this.lostPose(side, now);
        if (lost) outputs.push(lost);
        continue;
      }
      const previous = this.previousBySide.get(side);
      const neutralWrist = this.neutralWristBySide.get(side);
      const wristTarget = neutralWrist
        ? neutralWrist.clone().invert().multiply(measured.wrist).normalize()
        : measured.wrist;
      const angularDelta = previous ? previous.pose.wristRotation : undefined;
      if (
        angularDelta &&
        quaternionAngle(
          new Quaternion(angularDelta.x, angularDelta.y, angularDelta.z, angularDelta.w),
          wristTarget,
        ) > MAX_WRIST_DELTA
      ) {
        const lost = this.lostPose(side, now);
        if (lost) outputs.push(lost);
        continue;
      }
      const state: HandRetargetingState =
        previous && this.stateBySide.get(side) !== 'tracking' ? 'reacquiring' : 'tracking';
      const neutral = this.neutralBySide.get(side);
      const dt = previous ? clamp(now - previous.timestamp, 0, 0.25) : 0;
      const alpha = previous
        ? 1 - Math.exp(-dt / Math.max(0.001, this.sensitivity.smoothingSeconds))
        : 1;
      const joints = measured.joints.map((joint, index) => {
        const baseline = neutral?.[index] ?? 0;
        const curl = clamp(
          (joint.curlRadians - baseline) * this.sensitivity.fingerCurl,
          0,
          MAX_CURL,
        );
        const spread = clamp(
          joint.spreadRadians * this.sensitivity.fingerSpread,
          -MAX_SPREAD,
          MAX_SPREAD,
        );
        const prior = previous?.pose.joints[index];
        return {
          ...joint,
          curlRadians: prior ? prior.curlRadians + (curl - prior.curlRadians) * alpha : curl,
          spreadRadians: prior
            ? prior.spreadRadians + (spread - prior.spreadRadians) * alpha
            : spread,
        };
      });
      const priorWrist = previous?.pose.wristRotation;
      const wristTargetWithSensitivity = new Quaternion().slerp(
        wristTarget,
        this.sensitivity.wrist,
      );
      const wrist = priorWrist
        ? slerp(
            new Quaternion(priorWrist.x, priorWrist.y, priorWrist.z, priorWrist.w),
            wristTargetWithSensitivity,
            alpha,
          )
        : wristTargetWithSensitivity;
      const handBone: BoneId = side === 'left' ? 'handLeft' : 'handRight';
      const forearmBone: BoneId = side === 'left' ? 'lowerArmLeft' : 'lowerArmRight';
      const wristLocal = restWorldRotation(forearmBone).invert().multiply(wrist).normalize();
      const boneRotations: Partial<Record<BoneId, { x: number; y: number; z: number; w: number }>> =
        {
          [handBone]: quaternionValue(wristLocal),
        };
      for (const joint of joints) {
        const boneId = FINGER_BONES[joint.finger][side][joint.joint];
        if (boneId)
          boneRotations[boneId] = quaternionValue(
            localFingerRotation(boneId, joint.curlRadians, joint.spreadRadians),
          );
      }
      const pose: RetargetedHandPose = {
        side,
        trackId: hand.trackId,
        timestamp: frame.timestamp,
        state,
        wristRotation: quaternionValue(wristLocal),
        boneRotations,
        joints,
      };
      this.previousBySide.set(side, { timestamp: now, pose });
      this.lastSeenBySide.set(side, now);
      this.stateBySide.set(side, 'tracking');
      outputs.push(pose);
    }
    for (const side of ['left', 'right'] as const) {
      if (!present.has(side)) {
        const lost = this.lostPose(side, now);
        if (lost) outputs.push(lost);
      }
    }
    return outputs;
  }

  reset(): void {
    this.previousBySide.clear();
    this.lastSeenBySide.clear();
    this.stateBySide.clear();
  }

  private lostPose(side: HandSide, now: number): RetargetedHandPose | undefined {
    const previous = this.previousBySide.get(side);
    if (!previous) return undefined;
    const lastSeen = this.lastSeenBySide.get(side) ?? previous.timestamp;
    const lostFor = now - lastSeen;
    if (lostFor < this.sensitivity.holdSeconds) {
      this.stateBySide.set(side, 'lost');
      const held = { ...previous.pose, state: 'lost' as const, timestamp: now * 1000 };
      this.previousBySide.set(side, { timestamp: now, pose: held });
      return held;
    }
    const dt = clamp(now - previous.timestamp, 0, 0.25);
    const alpha = 1 - Math.exp(-dt / Math.max(0.001, this.sensitivity.smoothingSeconds));
    const neutralPose = createHandPose(side, 'neutral');
    const joints = previous.pose.joints.map((joint, index) => ({
      ...joint,
      curlRadians:
        joint.curlRadians + ((neutralPose[index]?.curlRadians ?? 0) - joint.curlRadians) * alpha,
      spreadRadians:
        joint.spreadRadians +
        ((neutralPose[index]?.spreadRadians ?? 0) - joint.spreadRadians) * alpha,
    }));
    const wrist = slerp(
      new Quaternion(
        previous.pose.wristRotation.x,
        previous.pose.wristRotation.y,
        previous.pose.wristRotation.z,
        previous.pose.wristRotation.w,
      ),
      new Quaternion(),
      alpha,
    );
    const state: HandRetargetingState = joints.every(
      (joint, index) => Math.abs(joint.curlRadians - (neutralPose[index]?.curlRadians ?? 0)) < 0.02,
    )
      ? 'lost'
      : 'reacquiring';
    this.stateBySide.set(side, state);
    const handBone: BoneId = side === 'left' ? 'handLeft' : 'handRight';
    const forearmBone: BoneId = side === 'left' ? 'lowerArmLeft' : 'lowerArmRight';
    const wristLocal = restWorldRotation(forearmBone).invert().multiply(wrist).normalize();
    const boneRotations = {
      ...previous.pose.boneRotations,
      [handBone]: quaternionValue(wristLocal),
    };
    for (const joint of joints) {
      const boneId = FINGER_BONES[joint.finger][side][joint.joint];
      if (boneId)
        boneRotations[boneId] = quaternionValue(
          localFingerRotation(boneId, joint.curlRadians, joint.spreadRadians),
        );
    }
    const pose: RetargetedHandPose = {
      ...previous.pose,
      timestamp: now * 1000,
      state,
      wristRotation: quaternionValue(wristLocal),
      boneRotations,
      joints,
    };
    this.previousBySide.set(side, { timestamp: now, pose });
    return pose;
  }
}

function quaternionAngle(a: Quaternion, b: Quaternion): number {
  return 2 * Math.acos(clamp(Math.abs(a.dot(b)), -1, 1));
}

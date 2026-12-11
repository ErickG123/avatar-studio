import { Quaternion, Vector3 } from 'three';
import type { BoneId, QuaternionValue } from '../avatar/avatar.model';
import { solveTwoBoneIk } from '../avatar/body-pose';
import type { UpperBodyBonePose } from '../avatar/body-pose.model';
import type { FacialChannel, FacialWeights, LookAtAngles } from '../avatar/facial-expression.model';
import type { RetargetedHandPose } from '../avatar/hand-retargeting.model';
import type { HandTrackingFrame } from '../tracking/hand-tracking.model';
import type {
  FusedAvatarMotion,
  MotionCalibrationProfile,
  MotionCaptureConfig,
  MotionRegionStatus,
  TrackingRegionState,
} from './motion-fusion.model';
import { DEFAULT_MOTION_CAPTURE_CONFIG } from './motion-fusion.model';

const IDENTITY: QuaternionValue = { x: 0, y: 0, z: 0, w: 1 };
const REST_DOWN = new Vector3(0, -1, 0);

function toQuat(v: QuaternionValue): Quaternion {
  return new Quaternion(v.x, v.y, v.z, v.w).normalize();
}

function toValue(q: Quaternion): QuaternionValue {
  return { x: q.x, y: q.y, z: q.z, w: q.w };
}

/** Coordinates Face, Pose, and Hand tracking into smoothed, ownership-safe avatar motion. */
export class MotionFusionEngine {
  private config: MotionCaptureConfig = DEFAULT_MOTION_CAPTURE_CONFIG;
  private calibration: MotionCalibrationProfile | undefined;

  private lastFaceTime = 0;
  private lastPoseTime = 0;
  private lastLeftHandTime = 0;
  private lastRightHandTime = 0;

  private latestFace: {
    weights: FacialWeights;
    lookAt: LookAtAngles;
    headRotation: QuaternionValue;
  } = {
    weights: {},
    lookAt: { yawRadians: 0, pitchRadians: 0 },
    headRotation: IDENTITY,
  };
  private latestPose: UpperBodyBonePose | undefined;
  private latestLeftHand: RetargetedHandPose | undefined;
  private latestRightHand: RetargetedHandPose | undefined;
  private latestHandFrame: HandTrackingFrame | undefined;

  private readonly smoothedBones = new Map<BoneId, Quaternion>();
  private smoothedHead = new Quaternion();

  setConfig(next: Partial<MotionCaptureConfig>): void {
    this.config = { ...this.config, ...next };
  }

  getConfig(): MotionCaptureConfig {
    return this.config;
  }

  setCalibration(profile: MotionCalibrationProfile | undefined): void {
    this.calibration = profile;
  }

  calibrateNeutralHead(): MotionCalibrationProfile {
    const profile: MotionCalibrationProfile = {
      id: 'local-default',
      neutralHeadRotation: this.latestFace.headRotation,
      updatedAt: new Date().toISOString(),
    };
    this.calibration = profile;
    return profile;
  }

  submitFace(
    timestamp: number,
    weights: FacialWeights,
    lookAt: LookAtAngles,
    headRotation: QuaternionValue,
  ): void {
    if (timestamp < this.lastFaceTime) return;
    this.lastFaceTime = timestamp;
    this.latestFace = { weights, lookAt, headRotation };
  }

  submitPose(pose: UpperBodyBonePose): void {
    if (pose.timestamp < this.lastPoseTime) return;
    this.lastPoseTime = pose.timestamp;
    this.latestPose = pose;
  }

  submitHands(frame: HandTrackingFrame, poses: readonly RetargetedHandPose[]): void {
    this.latestHandFrame = frame;
    for (const pose of poses) {
      if (pose.side === 'left') {
        if (pose.timestamp >= this.lastLeftHandTime) {
          this.lastLeftHandTime = pose.timestamp;
          this.latestLeftHand = pose;
        }
      } else if (pose.timestamp >= this.lastRightHandTime) {
        this.lastRightHandTime = pose.timestamp;
        this.latestRightHand = pose;
      }
    }
  }

  reset(): void {
    this.lastFaceTime = 0;
    this.lastPoseTime = 0;
    this.lastLeftHandTime = 0;
    this.lastRightHandTime = 0;
    this.latestPose = undefined;
    this.latestLeftHand = undefined;
    this.latestRightHand = undefined;
    this.latestHandFrame = undefined;
    this.smoothedBones.clear();
    this.smoothedHead.identity();
  }

  fuse(now: number): FusedAvatarMotion {
    const alpha = Math.max(0.12, Math.min(1, 1 - this.config.smoothing));
    const faceEnabled = this.config.enableFace && this.config.mode !== 'handsOnly';
    const poseEnabled =
      this.config.enablePose &&
      (this.config.mode === 'upperBody' || this.config.mode === 'fullBody');
    const handsEnabled = this.config.enableHands && this.config.mode !== 'headOnly';

    const regionState = (
      enabled: boolean,
      lastTime: number,
      partial = false,
    ): TrackingRegionState => {
      if (!enabled) return 'disabled';
      if (lastTime === 0) return 'searching';
      const age = now - lastTime;
      if (age <= 220) return partial ? 'partial' : 'tracking';
      if (age <= this.config.lostTimeoutMs) return 'temporarilyLost';
      return 'lost';
    };

    const faceState = regionState(faceEnabled, this.lastFaceTime);
    const leftHandState = regionState(handsEnabled, this.lastLeftHandTime);
    const rightHandState = regionState(handsEnabled, this.lastRightHandTime);
    const posePartial = Boolean(
      this.latestPose?.partialLeft || this.latestPose?.partialRight,
    );
    const poseState = regionState(poseEnabled, this.lastPoseTime, posePartial);

    const targetBones: Partial<Record<BoneId, QuaternionValue>> = {};

    // 1. Pose / Arm ownership
    if (poseEnabled && (poseState === 'tracking' || poseState === 'partial' || poseState === 'temporarilyLost')) {
      const p = this.latestPose;
      if (p) {
        if (p.spine) targetBones.spine = p.spine;
        if (p.upperArmLeft) targetBones.upperArmLeft = p.upperArmLeft;
        if (p.lowerArmLeft) targetBones.lowerArmLeft = p.lowerArmLeft;
        if (p.upperArmRight) targetBones.upperArmRight = p.upperArmRight;
        if (p.lowerArmRight) targetBones.lowerArmRight = p.lowerArmRight;
      }
    }

    // 2. Partial-visibility fallback: hand is visible by HandLandmarker even when Pose arm is missing
    if (handsEnabled && this.latestHandFrame) {
      for (const hand of this.latestHandFrame.hands) {
        const isLeft = hand.handedness === 'Left';
        const hasArm = isLeft ? Boolean(targetBones.upperArmLeft) : Boolean(targetBones.upperArmRight);
        const handActive = isLeft
          ? leftHandState === 'tracking' || leftHandState === 'temporarilyLost'
          : rightHandState === 'tracking' || rightHandState === 'temporarilyLost';
        if (!hasArm && handActive && hand.landmarks[0]) {
          const wristLm = hand.landmarks[0];
          const sideSign = isLeft ? -1 : 1;
          const shoulder = new Vector3(sideSign * 0.2, 0.35, 0);
          const x = (this.config.mirrorMode ? 1 - wristLm.x : wristLm.x) - 0.5;
          const y = -(wristLm.y - 0.5) + 0.2;
          const target = new Vector3(x * 0.85, y * 0.85, 0.32);
          const ik = solveTwoBoneIk(
            shoulder,
            target,
            new Vector3(sideSign * 0.28, 0.05, -0.15),
            0.34,
            0.31,
          );
          if (ik) {
            const elbowVec = new Vector3(ik.elbow.x, ik.elbow.y, ik.elbow.z);
            const targetVec = new Vector3(ik.target.x, ik.target.y, ik.target.z);
            const upperDir = elbowVec.clone().sub(shoulder).normalize();
            const lowerDir = targetVec.clone().sub(elbowVec).normalize();
            const upperQ = new Quaternion().setFromUnitVectors(REST_DOWN, upperDir).normalize();
            const lowerWorld = new Quaternion().setFromUnitVectors(REST_DOWN, lowerDir).normalize();
            const lowerLocal = upperQ.clone().invert().multiply(lowerWorld).normalize();
            if (isLeft) {
              targetBones.upperArmLeft = toValue(upperQ);
              targetBones.lowerArmLeft = toValue(lowerLocal);
            } else {
              targetBones.upperArmRight = toValue(upperQ);
              targetBones.lowerArmRight = toValue(lowerLocal);
            }
          }
        }
      }
    }

    // 3. Hand & Finger ownership
    const applyHand = (pose: RetargetedHandPose | undefined, state: TrackingRegionState): void => {
      if (!handsEnabled || !pose) return;
      if (state !== 'tracking' && state !== 'temporarilyLost') return;
      const wristBone: BoneId = pose.side === 'left' ? 'handLeft' : 'handRight';
      targetBones[wristBone] = pose.wristRotation;
      for (const [boneId, rot] of Object.entries(pose.boneRotations) as [BoneId, QuaternionValue][]) {
        targetBones[boneId] = rot;
      }
    };
    applyHand(this.latestLeftHand, leftHandState);
    applyHand(this.latestRightHand, rightHandState);

    // 4. Smooth all active bones and smoothly recover lost bones toward identity
    const boneRotations: Partial<Record<BoneId, QuaternionValue>> = {};
    const allKeys = new Set<BoneId>([
      ...this.smoothedBones.keys(),
      ...(Object.keys(targetBones) as BoneId[]),
    ]);
    for (const boneId of allKeys) {
      const prev = this.smoothedBones.get(boneId) ?? new Quaternion();
      const targetVal = targetBones[boneId];
      const targetQ = targetVal ? toQuat(targetVal) : new Quaternion();
      const next = prev.clone().slerp(targetQ, targetVal ? alpha : alpha * 0.45).normalize();
      if (!targetVal && next.angleTo(new Quaternion()) < 0.01) {
        this.smoothedBones.delete(boneId);
        boneRotations[boneId] = IDENTITY;
      } else {
        this.smoothedBones.set(boneId, next);
        boneRotations[boneId] = toValue(next);
      }
    }

    // 5. Head & Facial smoothing + calibration
    const targetHead =
      faceEnabled && (faceState === 'tracking' || faceState === 'temporarilyLost')
        ? toQuat(this.latestFace.headRotation)
        : new Quaternion();
    if (this.calibration?.neutralHeadRotation && faceEnabled) {
      const invCal = toQuat(this.calibration.neutralHeadRotation).invert();
      targetHead.premultiply(invCal).normalize();
    }
    this.smoothedHead.slerp(targetHead, alpha).normalize();

    const scaledWeights: Partial<Record<FacialChannel, number>> = {};
    if (faceEnabled && (faceState === 'tracking' || faceState === 'temporarilyLost')) {
      for (const [k, v] of Object.entries(this.latestFace.weights) as [FacialChannel, number][]) {
        scaledWeights[k] = Math.min(1, Math.max(0, v * this.config.expressionIntensity));
      }
    }

    const status: MotionRegionStatus = {
      face: faceState,
      leftHand: leftHandState,
      rightHand: rightHandState,
      pose: poseState,
    };

    return {
      timestamp: now,
      status,
      updatedBonesCount: Object.keys(boneRotations).length,
      boneRotations,
      facialWeights: scaledWeights,
      lookAt: faceEnabled ? this.latestFace.lookAt : { yawRadians: 0, pitchRadians: 0 },
      headRotation: toValue(this.smoothedHead),
      allowIdleForHead:
        this.config.idlePolicy === 'nonTrackedOnly' &&
        (faceState === 'disabled' || faceState === 'lost' || faceState === 'searching'),
      allowIdleForArms:
        this.config.idlePolicy === 'nonTrackedOnly' &&
        (poseState === 'disabled' || poseState === 'lost' || poseState === 'searching') &&
        leftHandState !== 'tracking' &&
        rightHandState !== 'tracking',
    };
  }
}

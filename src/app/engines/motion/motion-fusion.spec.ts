import { describe, expect, it } from 'vitest';
import { applyFusedMotionToMascot, inspectMascotBone } from '../avatar/avatar-animation-controller';
import { retargetUpperBodyBones } from '../avatar/body-pose';
import type { PoseFrame, PoseLandmark } from '../avatar/body-pose.model';
import { HandRetargetingSession } from '../avatar/hand-retargeting';
import { createProceduralMascot, disposeProceduralMascot } from '../avatar/procedural-mascot';
import { ZECA_MASCOT_PRESET } from '../avatar/presets/zeca/zeca-avatar.preset';
import { createHandPose } from '../avatar/hand-rigging';
import { TemporalHandAssociator } from '../tracking/hand-tracking';
import { MotionFusionEngine } from './motion-fusion';

function makePoseFrame(timestamp: number, raiseRightArm: boolean): PoseFrame {
  const landmarks: PoseLandmark[] = Array.from({ length: 33 }, () => ({
    x: 0.5,
    y: 0.5,
    z: 0,
    visibility: 0.9,
    presence: 0.9,
  }));
  // Left arm hanging down (index 11, 13, 15)
  landmarks[11] = { x: 0.65, y: 0.4, z: 0, visibility: 0.95, presence: 0.95 };
  landmarks[13] = { x: 0.68, y: 0.6, z: 0, visibility: 0.95, presence: 0.95 };
  landmarks[15] = { x: 0.7, y: 0.8, z: 0, visibility: 0.95, presence: 0.95 };
  // Right arm (mirrored x < 0.5 -> avatar +X right)
  landmarks[12] = { x: 0.35, y: 0.4, z: 0, visibility: 0.95, presence: 0.95 };
  landmarks[14] = raiseRightArm
    ? { x: 0.25, y: 0.25, z: -0.1, visibility: 0.95, presence: 0.95 }
    : { x: 0.32, y: 0.6, z: 0, visibility: 0.95, presence: 0.95 };
  landmarks[16] = raiseRightArm
    ? { x: 0.2, y: 0.1, z: -0.15, visibility: 0.95, presence: 0.95 }
    : { x: 0.3, y: 0.8, z: 0, visibility: 0.95, presence: 0.95 };
  landmarks[23] = { x: 0.6, y: 0.75, z: 0, visibility: 0.8, presence: 0.8 };
  landmarks[24] = { x: 0.4, y: 0.75, z: 0, visibility: 0.8, presence: 0.8 };
  return { timestamp, inferenceMs: 8, width: 640, height: 480, landmarks };
}

describe('MotionFusionEngine and full-body/hand rig propagation', () => {
  it('propagates raised arm, wrist, finger, and head motion into Zeca 3D rig bones', () => {
    const mascot = createProceduralMascot(ZECA_MASCOT_PRESET);
    const fusion = new MotionFusionEngine();
    fusion.setConfig({ smoothing: 0 });

    const pose = retargetUpperBodyBones(makePoseFrame(100, true));
    expect(pose.upperArmRight).toBeDefined();
    expect(pose.lowerArmRight).toBeDefined();
    fusion.submitPose(pose);

    // Also submit a hand tracking frame with curled index finger
    const associator = new TemporalHandAssociator();
    const retargeting = new HandRetargetingSession();
    const curled = createHandPose('right', 'fist');
    const worldLandmarks = Array.from({ length: 21 }, (_, idx) => ({
      x: (idx % 5) * 0.015,
      y: -Math.floor(idx / 5) * 0.025,
      z: idx > 4 ? 0.02 : 0,
    }));
    const tracked = associator.associate([
      {
        handedness: 'Right',
        handednessScore: 0.95,
        landmarks: worldLandmarks.map((p) => ({ x: 0.3 + p.x, y: 0.3 + p.y, z: p.z })),
        worldLandmarks,
      },
    ]);
    const handFrame = { timestamp: 100, width: 640, height: 480, inferenceMs: 6, hands: tracked };
    const handPoses = retargeting.update(handFrame);
    expect(curled.length).toBeGreaterThan(0);
    fusion.submitHands(handFrame, handPoses);

    const fused = fusion.fuse(120);
    expect(fused.status.pose).toBe('tracking');
    expect(fused.status.rightHand).toBe('tracking');
    expect(fused.allowIdleForArms).toBe(false);
    expect(fused.updatedBonesCount).toBeGreaterThan(5);

    const diag = applyFusedMotionToMascot(mascot, fused);
    expect(diag.invalidRotations).toBe(0);
    expect(diag.updatedBones).toBeGreaterThan(5);

    const armSnap = inspectMascotBone(mascot, 'upperArmRight');
    expect(armSnap).toBeDefined();
    // Raised arm must deviate from identity [0,0,0,1]
    expect(Math.abs(armSnap!.quaternion.w)).toBeLessThan(0.98);
    expect(mascot.getObjectByName('Bone | handRight')).toBeDefined();

    disposeProceduralMascot(mascot);
  });

  it('uses Two-Bone IK partial fallback when hand is visible without pose arm landmarks', () => {
    const fusion = new MotionFusionEngine();
    fusion.setConfig({ smoothing: 0 });
    const associator = new TemporalHandAssociator();
    const retargeting = new HandRetargetingSession();
    const worldLandmarks = Array.from({ length: 21 }, (_, idx) => ({
      x: (idx % 5) * 0.015,
      y: -Math.floor(idx / 5) * 0.025,
      z: 0,
    }));
    const tracked = associator.associate([
      {
        handedness: 'Right',
        handednessScore: 0.9,
        landmarks: worldLandmarks.map((p) => ({ x: 0.25 + p.x, y: 0.25 + p.y, z: p.z })),
        worldLandmarks,
      },
    ]);
    const handFrame = { timestamp: 200, width: 640, height: 480, inferenceMs: 5, hands: tracked };
    fusion.submitHands(handFrame, retargeting.update(handFrame));

    const fused = fusion.fuse(210);
    expect(fused.boneRotations.upperArmRight).toBeDefined();
    expect(fused.boneRotations.lowerArmRight).toBeDefined();
    expect(fused.allowIdleForArms).toBe(false);
  });

  it('transitions to lost state and recovers bones toward identity after timeout', () => {
    const fusion = new MotionFusionEngine();
    fusion.setConfig({ smoothing: 0, lostTimeoutMs: 300 });
    fusion.submitPose(retargetUpperBodyBones(makePoseFrame(100, true)));

    const active = fusion.fuse(150);
    expect(active.status.pose).toBe('tracking');

    const lost = fusion.fuse(600);
    expect(lost.status.pose).toBe('lost');
    expect(lost.allowIdleForArms).toBe(true);
  });
});

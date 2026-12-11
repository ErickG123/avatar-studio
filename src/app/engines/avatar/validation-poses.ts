import { Bone, Euler, Group } from 'three';
import { applyFacialPose } from './facial-expressions';
import type { ValidationPoseDefinition, ValidationPoseId } from './validation-poses.model';

const DEG = Math.PI / 180;

export const VALIDATION_POSES: Readonly<Record<ValidationPoseId, ValidationPoseDefinition>> = {
  neutral: {
    id: 'neutral',
    bones: {},
    facial: { smile: 0.25, mouthSmileLeft: 0.1, mouthSmileRight: 0.18 },
  },
  aPose: {
    id: 'aPose',
    bones: {
      'Bone | upperArmLeft': { x: 0, y: 0, z: -24 },
      'Bone | upperArmRight': { x: 0, y: 0, z: 24 },
      'Bone | thighLeft': { x: 0, y: 0, z: -6 },
      'Bone | thighRight': { x: 0, y: 0, z: 6 },
    },
    facial: { smile: 0.25 },
  },
  tPose: {
    id: 'tPose',
    bones: {
      'Bone | upperArmLeft': { x: 0, y: 0, z: -85 },
      'Bone | upperArmRight': { x: 0, y: 0, z: 85 },
    },
    facial: {},
  },
  crossedArms: {
    id: 'crossedArms',
    bones: {
      'Bone | clavicleLeft': { x: 0, y: 12, z: 0 },
      'Bone | clavicleRight': { x: 0, y: -12, z: 0 },
      'Bone | upperArmLeft': { x: -38, y: 26, z: 12 },
      'Bone | upperArmRight': { x: -42, y: -26, z: -12 },
      'Bone | lowerArmLeft': { x: -82, y: 42, z: 28 },
      'Bone | lowerArmRight': { x: -88, y: -42, z: -28 },
    },
    facial: { smile: 0.45, mouthSmileLeft: 0.2, mouthSmileRight: 0.3, browUp: 0.08 },
  },
  handNearChin: {
    id: 'handNearChin',
    bones: {
      'Bone | upperArmRight': { x: -58, y: -18, z: -12 },
      'Bone | lowerArmRight': { x: -108, y: -14, z: -18 },
      'Bone | handRight': { x: 18, y: 0, z: 12 },
      'Bone | upperArmLeft': { x: -12, y: 8, z: -10 },
      'Bone | lowerArmLeft': { x: -34, y: 12, z: 8 },
    },
    facial: { smile: 0.42, mouthSmileLeft: 0.16, mouthSmileRight: 0.28, browUp: 0.1 },
  },
  wave: {
    id: 'wave',
    bones: {
      'Bone | upperArmRight': { x: -24, y: -10, z: 112 },
      'Bone | lowerArmRight': { x: -18, y: 0, z: 54 },
      'Bone | upperArmLeft': { x: 0, y: 0, z: -12 },
    },
    facial: { smile: 0.72, browUp: 0.18 },
  },
  pointing: {
    id: 'pointing',
    bones: {
      'Bone | upperArmRight': { x: -72, y: -8, z: 14 },
      'Bone | lowerArmRight': { x: -12, y: 0, z: 0 },
      'Bone | middleProximalRight': { x: 75, y: 0, z: 0 },
      'Bone | ringProximalRight': { x: 80, y: 0, z: 0 },
      'Bone | littleProximalRight': { x: 82, y: 0, z: 0 },
      'Bone | upperArmLeft': { x: 0, y: 0, z: -12 },
    },
    facial: { smile: 0.48, browUp: 0.12 },
  },
  presentation: {
    id: 'presentation',
    bones: {
      'Bone | upperArmRight': { x: -35, y: -22, z: 32 },
      'Bone | lowerArmRight': { x: -48, y: -18, z: 12 },
      'Bone | handRight': { x: -15, y: 25, z: 0 },
      'Bone | upperArmLeft': { x: -10, y: 8, z: -16 },
      'Bone | lowerArmLeft': { x: -25, y: 10, z: 6 },
    },
    facial: { smile: 0.6, mouthSmileRight: 0.22, browUp: 0.12 },
  },
  smile: {
    id: 'smile',
    bones: {
      'Bone | upperArmLeft': { x: 0, y: 0, z: -10 },
      'Bone | upperArmRight': { x: 0, y: 0, z: 10 },
    },
    facial: { smile: 0.82, mouthSmileLeft: 0.35, mouthSmileRight: 0.42, browUp: 0.12 },
  },
  armsUp: {
    id: 'armsUp',
    bones: {
      'Bone | upperArmLeft': { x: -12, y: 0, z: -145 },
      'Bone | upperArmRight': { x: -12, y: 0, z: 145 },
      'Bone | lowerArmLeft': { x: 0, y: 0, z: -18 },
      'Bone | lowerArmRight': { x: 0, y: 0, z: 18 },
    },
    facial: { smile: 0.65, browUp: 0.16 },
  },
  closedFists: {
    id: 'closedFists',
    bones: {
      'Bone | upperArmLeft': { x: -24, y: 8, z: -14 },
      'Bone | upperArmRight': { x: -24, y: -8, z: 14 },
      'Bone | lowerArmLeft': { x: -64, y: 0, z: 0 },
      'Bone | lowerArmRight': { x: -64, y: 0, z: 0 },
      'Bone | indexProximalLeft': { x: 85, y: 0, z: 0 },
      'Bone | indexIntermediateLeft': { x: 85, y: 0, z: 0 },
      'Bone | middleProximalLeft': { x: 85, y: 0, z: 0 },
      'Bone | middleIntermediateLeft': { x: 85, y: 0, z: 0 },
      'Bone | ringProximalLeft': { x: 85, y: 0, z: 0 },
      'Bone | ringIntermediateLeft': { x: 85, y: 0, z: 0 },
      'Bone | littleProximalLeft': { x: 85, y: 0, z: 0 },
      'Bone | littleIntermediateLeft': { x: 85, y: 0, z: 0 },
      'Bone | indexProximalRight': { x: 85, y: 0, z: 0 },
      'Bone | indexIntermediateRight': { x: 85, y: 0, z: 0 },
      'Bone | middleProximalRight': { x: 85, y: 0, z: 0 },
      'Bone | middleIntermediateRight': { x: 85, y: 0, z: 0 },
      'Bone | ringProximalRight': { x: 85, y: 0, z: 0 },
      'Bone | ringIntermediateRight': { x: 85, y: 0, z: 0 },
      'Bone | littleProximalRight': { x: 85, y: 0, z: 0 },
      'Bone | littleIntermediateRight': { x: 85, y: 0, z: 0 },
    },
    facial: { smile: 0.35 },
  },
  openHands: {
    id: 'openHands',
    bones: {
      'Bone | upperArmLeft': { x: -22, y: 12, z: -22 },
      'Bone | upperArmRight': { x: -22, y: -12, z: 22 },
      'Bone | lowerArmLeft': { x: -45, y: 0, z: 0 },
      'Bone | lowerArmRight': { x: -45, y: 0, z: 0 },
      'Bone | handLeft': { x: 0, y: 35, z: 0 },
      'Bone | handRight': { x: 0, y: -35, z: 0 },
    },
    facial: { smile: 0.55, browUp: 0.1 },
  },
};

export function applyValidationPose(mascot: Group, poseId: ValidationPoseId): ValidationPoseDefinition {
  const definition = VALIDATION_POSES[poseId];
  mascot.traverse((node) => {
    if ((node instanceof Group || node instanceof Bone) && node.name.startsWith('Bone | ')) {
      const rot = definition.bones[node.name];
      if (rot) {
        node.rotation.copy(new Euler(rot.x * DEG, rot.y * DEG, rot.z * DEG, 'XYZ'));
      } else {
        node.rotation.set(0, 0, 0);
      }
    }
  });
  const head = mascot.getObjectByName('Head module');
  if (head instanceof Group) {
    applyFacialPose(head, definition.facial);
  }
  return definition;
}

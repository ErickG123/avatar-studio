import type {
  ExpressionLayer,
  FacialChannel,
  FacialWeights,
  LookAtAngles,
} from './facial-expression.model';
import type { QuaternionValue } from './avatar.model';
import { Group, Mesh } from 'three';

const CHANNELS: readonly FacialChannel[] = [
  'blinkLeft',
  'blinkRight',
  'smile',
  'frown',
  'surprised',
  'browUp',
  'browDown',
  'jawOpen',
  'mouthOpen',
  'mouthPucker',
  'mouthFunnel',
  'mouthStretch',
  'mouthSmileLeft',
  'mouthSmileRight',
  'visemeAa',
  'visemeIh',
  'visemeOu',
  'visemeEe',
  'visemeOh',
];
const VISEMES: readonly FacialChannel[] = [
  'visemeAa',
  'visemeIh',
  'visemeOu',
  'visemeEe',
  'visemeOh',
];

export function clampFacialWeights(weights: FacialWeights): Record<FacialChannel, number> {
  const output: Record<FacialChannel, number> = {
    blinkLeft: 0,
    blinkRight: 0,
    smile: 0,
    frown: 0,
    surprised: 0,
    browUp: 0,
    browDown: 0,
    jawOpen: 0,
    mouthOpen: 0,
    mouthPucker: 0,
    mouthFunnel: 0,
    mouthStretch: 0,
    mouthSmileLeft: 0,
    mouthSmileRight: 0,
    visemeAa: 0,
    visemeIh: 0,
    visemeOu: 0,
    visemeEe: 0,
    visemeOh: 0,
  };
  for (const channel of CHANNELS) {
    const value = weights[channel] ?? 0;
    if (!Number.isFinite(value)) throw new RangeError(`Expression ${channel} must be finite.`);
    output[channel] = Math.min(1, Math.max(0, value));
  }
  return output;
}

export function composeExpressions(
  layers: readonly ExpressionLayer[],
): Record<FacialChannel, number> {
  const sorted = [...layers].sort((a, b) => a.priority - b.priority);
  const result = clampFacialWeights({});
  for (const layer of sorted) {
    if (!Number.isFinite(layer.priority))
      throw new RangeError('Expression priority must be finite.');
    const next = clampFacialWeights(layer.weights);
    for (const channel of CHANNELS) if (next[channel] > 0) result[channel] = next[channel];
  }
  const conflict = Math.min(result.smile, result.frown);
  result.smile -= conflict;
  result.frown -= conflict;
  const visemeTotal = VISEMES.reduce((sum, channel) => sum + result[channel], 0);
  if (visemeTotal > 1) for (const channel of VISEMES) result[channel] /= visemeTotal;
  result.jawOpen = Math.max(result.jawOpen, result.mouthOpen, result.visemeAa, result.visemeOh);
  return result;
}

export function clampLookAt(yawRadians: number, pitchRadians: number): LookAtAngles {
  if (!Number.isFinite(yawRadians) || !Number.isFinite(pitchRadians))
    throw new RangeError('Look-at angles must be finite.');
  return {
    yawRadians: Math.min(0.48, Math.max(-0.48, yawRadians)),
    pitchRadians: Math.min(0.32, Math.max(-0.32, pitchRadians)),
  };
}

export function applyFacialPose(
  head: Group,
  weights: FacialWeights,
  lookAt: LookAtAngles = { yawRadians: 0, pitchRadians: 0 },
  headRotation: QuaternionValue = { x: 0, y: 0, z: 0, w: 1 },
): void {
  const expression = clampFacialWeights(weights);
  const gaze = clampLookAt(lookAt.yawRadians, lookAt.pitchRadians);
  head.quaternion.set(headRotation.x, headRotation.y, headRotation.z, headRotation.w).normalize();
  const mouthOpen = expression.jawOpen;
  head.traverse((node) => {
    if (node instanceof Group && node.name.startsWith('Eye group')) {
      const side = node.name.endsWith('-1') ? 'Left' : 'Right';
      const blink = expression[side === 'Left' ? 'blinkLeft' : 'blinkRight'];
      node.rotation.set(gaze.pitchRadians * 0.32, gaze.yawRadians, 0);
      node.traverse((child) => {
        if (!(child instanceof Mesh)) return;
        if (
          child.name.startsWith('Eye | sclera') ||
          child.name.startsWith('Eye | iris') ||
          child.name.startsWith('Eye | pupil') ||
          child.name.startsWith('Eye | catchlight')
        )
          child.scale.y = Number(child.userData['baseScaleY']) * Math.max(0.08, 1 - blink * 0.92);
        if (child.name.startsWith('Eyelid | upper') || child.name.startsWith('Eyelid | lash')) {
          child.scale.y = Number(child.userData['baseScaleY'] || 1) * (1 + blink * 0.65);
          child.position.y = -blink * 0.042;
        }
        if (child.name.startsWith('Eyelid | lower'))
          child.scale.y = Number(child.userData['baseScaleY'] || 1) * Math.max(0.35, 1 - blink * 0.5);
      });
    }
    if (!(node instanceof Mesh)) return;
    if (node.name === 'Mouth | oral cavity') {
      const smile = (expression.smile + expression.mouthSmileLeft + expression.mouthSmileRight) / 3;
      node.visible = mouthOpen > 0.05;
      node.scale.y =
        (Number(node.userData['baseScaleY']) || 0.004) * (1 + mouthOpen * 8 + smile * 1.2);
      node.scale.x =
        (Number(node.userData['baseScaleX']) || 0.038) *
        (1 -
          expression.mouthPucker * 0.5 -
          expression.mouthFunnel * 0.35 +
          expression.mouthStretch * 0.35);
    } else if (node.name === 'Mouth | upper teeth') {
      node.visible = mouthOpen > 0.08;
      node.scale.y = (Number(node.userData['baseScaleY']) || 0.0022) * (1 + mouthOpen * 4);
    } else if (node.name === 'Mouth | tongue') {
      node.visible = mouthOpen > 0.12;
      node.scale.y = (Number(node.userData['baseScaleY']) || 0.004) * (1 + mouthOpen * 2.5);
    } else if (node.name.startsWith('Mouth | corner')) {
      const side = Number(node.userData['side']);
      const channel = side < 0 ? expression.mouthSmileLeft : expression.mouthSmileRight;
      node.position.y =
        -0.09 + (expression.smile * 0.012 + channel * 0.018 - expression.frown * 0.01);
    } else if (node.name === 'Mouth | upper lip' || node.name === 'Mouth | lower lip') {
      const position = node.geometry.getAttribute('position');
      let base = node.userData['basePositions'];
      if (!(base instanceof Float32Array)) {
        base = Float32Array.from(position.array);
        node.userData['basePositions'] = base;
      }
      for (let index = 0; index < position.count; index += 1) {
        const x = base[index * 3];
        const smile = x < 0 ? expression.mouthSmileLeft : expression.mouthSmileRight;
        const movement = expression.smile * 0.012 + smile * 0.012 - expression.frown * 0.01;
        position.setY(
          index,
          base[index * 3 + 1] +
            (node.name.endsWith('upper lip') ? movement : -movement * 0.35 - mouthOpen * 0.016),
        );
      }
      position.needsUpdate = true;
      node.geometry.computeVertexNormals();
    } else if (node.name.startsWith('Brow |')) {
      const side = Number(node.userData['side']);
      const asymmetry = side < 0 ? 1 : -1;
      const position = node.geometry.getAttribute('position');
      let base = node.userData['basePositions'];
      if (!(base instanceof Float32Array)) {
        base = Float32Array.from(position.array);
        node.userData['basePositions'] = base;
      }
      const lift =
        expression.browUp * 0.025 -
        expression.browDown * 0.02 +
        asymmetry * expression.surprised * 0.018;
      for (let index = 0; index < position.count; index += 1)
        position.setY(index, base[index * 3 + 1] + lift);
      position.needsUpdate = true;
      node.geometry.computeVertexNormals();
    }
  });
}

import type { QuaternionValue } from '../avatar/avatar.model';
import type { MotionPoseFrame, MotionPoseSample, MotionRecording } from './motion-recording.model';
import { MAX_RECORDING_BYTES, MAX_RECORDING_DURATION_MS } from './motion-recording.model';

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

export function parseMotionRecording(value: unknown): MotionRecording {
  if (
    !isObject(value) ||
    value['schemaVersion'] !== 1 ||
    typeof value['id'] !== 'string' ||
    !value['id'] ||
    typeof value['rigId'] !== 'string' ||
    !value['rigId']
  )
    throw new TypeError('Motion recording identity or schema is invalid.');
  if (typeof value['createdAt'] !== 'string' || !Number.isFinite(Date.parse(value['createdAt'])))
    throw new TypeError('Motion recording timestamp is invalid.');
  if (
    !isFiniteNumber(value['samplingIntervalMs']) ||
    value['samplingIntervalMs'] < 1 ||
    value['samplingIntervalMs'] > 1000
  )
    throw new RangeError('Motion recording sampling interval is invalid.');
  if (!isObject(value['calibration']) || !Array.isArray(value['frames']))
    throw new TypeError('Motion recording calibration or frames are invalid.');
  const calibration: Record<string, number | string> = {};
  for (const [name, item] of Object.entries(value['calibration'])) {
    if (!name || !(typeof item === 'string' || isFiniteNumber(item)))
      throw new TypeError('Motion calibration metadata is invalid.');
    calibration[name] = item;
  }
  const frames = value['frames'].map(parseFrame);
  if (frames.length === 0 || frames[0]!.timeMs !== 0)
    throw new TypeError('Motion recording must begin at time zero and contain frames.');
  if (frames.some((frame, index) => index > 0 && frame.timeMs <= frames[index - 1]!.timeMs))
    throw new TypeError('Motion frame timestamps must increase strictly.');
  if (frames.at(-1)!.timeMs > MAX_RECORDING_DURATION_MS)
    throw new RangeError('Motion recording exceeds the duration limit.');
  if (new TextEncoder().encode(JSON.stringify(value)).byteLength > MAX_RECORDING_BYTES)
    throw new RangeError('Motion recording exceeds the size limit.');
  return {
    id: value['id'],
    schemaVersion: 1,
    rigId: value['rigId'],
    createdAt: value['createdAt'],
    samplingIntervalMs: value['samplingIntervalMs'],
    calibration,
    frames,
  };
}

export function sampleMotionRecording(
  recording: MotionRecording,
  timeMs: number,
): MotionPoseSample {
  const frames = recording.frames;
  const time = Math.max(0, Math.min(Number.isFinite(timeMs) ? timeMs : 0, frames.at(-1)!.timeMs));
  let next = frames.findIndex((frame) => frame.timeMs >= time);
  if (next < 0) next = frames.length - 1;
  if (next === 0 || frames[next]!.timeMs === time) return cloneSample(frames[next]!);
  const before = frames[next - 1]!;
  const after = frames[next]!;
  const amount = (time - before.timeMs) / (after.timeMs - before.timeMs);
  const bones: Record<string, QuaternionValue> = {};
  for (const name of new Set([...Object.keys(before.bones), ...Object.keys(after.bones)])) {
    const a = before.bones[name] ?? after.bones[name]!;
    const b = after.bones[name] ?? a;
    bones[name] = slerp(a, b, amount);
  }
  const expressions: Record<string, number> = {};
  for (const name of new Set([
    ...Object.keys(before.expressions),
    ...Object.keys(after.expressions),
  ])) {
    const a = before.expressions[name] ?? after.expressions[name] ?? 0;
    const b = after.expressions[name] ?? a;
    expressions[name] = a + (b - a) * amount;
  }
  return { bones, expressions, events: amount < 0.5 ? before.events : after.events };
}

export function trimMotionRecording(
  recording: MotionRecording,
  inMs: number,
  outMs: number,
): MotionRecording {
  const duration = recording.frames.at(-1)!.timeMs;
  const start = Math.max(0, Math.min(inMs, duration));
  const end = Math.max(start, Math.min(outMs, duration));
  const selected = recording.frames.filter((frame) => frame.timeMs >= start && frame.timeMs <= end);
  const startPose = sampleMotionRecording(recording, start);
  const frames: MotionPoseFrame[] = [{ timeMs: 0, ...startPose }];
  for (const frame of selected) {
    if (frame.timeMs <= start) continue;
    frames.push({ ...frame, timeMs: frame.timeMs - start });
  }
  return { ...recording, id: crypto.randomUUID(), createdAt: new Date().toISOString(), frames };
}

export function slerp(a: QuaternionValue, b: QuaternionValue, amount: number): QuaternionValue {
  const t = Math.max(0, Math.min(1, amount));
  let dot = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w;
  let bx = b.x,
    by = b.y,
    bz = b.z,
    bw = b.w;
  if (dot < 0) {
    dot = -dot;
    bx = -bx;
    by = -by;
    bz = -bz;
    bw = -bw;
  }
  let left: number, right: number;
  if (dot > 0.9995) {
    left = 1 - t;
    right = t;
  } else {
    const angle = Math.acos(Math.max(-1, Math.min(1, dot)));
    const sine = Math.sin(angle);
    left = Math.sin((1 - t) * angle) / sine;
    right = Math.sin(t * angle) / sine;
  }
  const x = left * a.x + right * bx,
    y = left * a.y + right * by,
    z = left * a.z + right * bz,
    w = left * a.w + right * bw;
  const norm = Math.hypot(x, y, z, w) || 1;
  return { x: x / norm, y: y / norm, z: z / norm, w: w / norm };
}

function parseFrame(value: unknown, index: number): MotionPoseFrame {
  if (
    !isObject(value) ||
    !isFiniteNumber(value['timeMs']) ||
    value['timeMs'] < 0 ||
    !isObject(value['bones']) ||
    !isObject(value['expressions']) ||
    !Array.isArray(value['events'])
  )
    throw new TypeError(`Motion frame ${index} is invalid.`);
  const bones: Record<string, QuaternionValue> = {};
  for (const [name, raw] of Object.entries(value['bones'])) {
    if (!name || !isObject(raw) || !['x', 'y', 'z', 'w'].every((axis) => isFiniteNumber(raw[axis])))
      throw new TypeError(`Motion frame ${index} contains an invalid bone quaternion.`);
    const quaternion = {
      x: raw['x'] as number,
      y: raw['y'] as number,
      z: raw['z'] as number,
      w: raw['w'] as number,
    };
    const magnitude = Math.hypot(quaternion.x, quaternion.y, quaternion.z, quaternion.w);
    if (magnitude < 1e-6 || Math.abs(magnitude - 1) > 0.01)
      throw new RangeError(`Motion frame ${index} has a non-normalized quaternion.`);
    bones[name] = quaternion;
  }
  const expressions: Record<string, number> = {};
  for (const [name, raw] of Object.entries(value['expressions'])) {
    if (!name || !isFiniteNumber(raw) || raw < 0 || raw > 1)
      throw new TypeError(`Motion frame ${index} contains an invalid expression weight.`);
    expressions[name] = raw;
  }
  if (!value['events'].every((event: unknown) => typeof event === 'string'))
    throw new TypeError(`Motion frame ${index} contains an invalid event.`);
  return { timeMs: value['timeMs'], bones, expressions, events: value['events'] };
}

function cloneSample(frame: MotionPoseFrame): MotionPoseSample {
  return {
    bones: structuredClone(frame.bones),
    expressions: { ...frame.expressions },
    events: [...frame.events],
  };
}

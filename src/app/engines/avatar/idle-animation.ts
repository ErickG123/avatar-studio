import type { IdlePose } from './idle-animation.model';

export function sampleIdlePose(timeSeconds: number, intensity = 1): IdlePose {
  if (!Number.isFinite(timeSeconds) || !Number.isFinite(intensity))
    throw new RangeError('Idle animation input must be finite.');
  const amount = Math.max(0, Math.min(1, intensity));
  const phase = Math.max(0, timeSeconds);
  if (amount === 0)
    return {
      breath: 0,
      headYaw: 0,
      headPitch: 0,
      blink: 0,
      gaze: { yawRadians: 0, pitchRadians: 0 },
    };
  const blinkPhase = ((phase + Math.sin(phase * 0.19) * 0.11) % 3.7) / 3.7;
  const blink = blinkPhase > 0.94 ? Math.sin(((blinkPhase - 0.94) / 0.06) * Math.PI) : 0;
  return {
    breath: Math.sin(phase * 1.55) * 0.006 * amount,
    headYaw: Math.sin(phase * 0.31) * 0.025 * amount,
    headPitch: Math.sin(phase * 0.47 + 0.8) * 0.012 * amount,
    blink: Math.max(0, blink) * amount,
    gaze: {
      yawRadians: Math.sin(phase * 0.63) * 0.035 * amount,
      pitchRadians: Math.sin(phase * 0.39 + 1) * 0.016 * amount,
    },
  };
}

import type { AudioAnalysisFrame, AudioAnalysisOptions, AudioViseme } from './audio-analysis.model';

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

export function analyzeAudioSamples(
  samples: ArrayLike<number>,
  previousLevel: number,
  options: AudioAnalysisOptions,
  spectralCentroidHz?: number,
): AudioAnalysisFrame {
  if (samples.length === 0) {
    return { rms: 0, level: 0, jawOpen: 0, viseme: 'closed', gated: false };
  }
  let squareSum = 0;
  for (let index = 0; index < samples.length; index += 1) {
    const sample = samples[index] ?? 0;
    if (!Number.isFinite(sample)) continue;
    squareSum += sample * sample;
  }
  const rms = Math.sqrt(squareSum / samples.length);
  const gated = rms >= Math.max(0, options.gate);
  const target = gated ? clamp01((rms - options.gate) * options.sensitivity) : 0;
  const coefficient = target > previousLevel ? options.attack : options.release;
  const level = clamp01(previousLevel + (target - previousLevel) * clamp01(coefficient));
  const smoothed = clamp01(previousLevel + (level - previousLevel) * clamp01(options.smoothing));
  const jawOpen = gated ? smoothed : 0;
  return {
    rms,
    level: jawOpen,
    jawOpen,
    viseme: inferApproximateViseme(jawOpen, spectralCentroidHz),
    gated,
  };
}

/** Energy/spectral heuristics are approximate mouth shapes, not phoneme recognition. */
export function inferApproximateViseme(level: number, spectralCentroidHz?: number): AudioViseme {
  if (level < 0.08) return 'closed';
  if (spectralCentroidHz !== undefined && Number.isFinite(spectralCentroidHz)) {
    if (spectralCentroidHz > 2600) return 'wide';
    if (spectralCentroidHz < 900 && level > 0.2) return 'rounded';
  }
  return level > 0.55 ? 'open' : 'wide';
}

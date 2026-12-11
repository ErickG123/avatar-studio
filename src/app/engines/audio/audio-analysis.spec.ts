import { describe, expect, it } from 'vitest';
import { analyzeAudioSamples, inferApproximateViseme } from './audio-analysis';
import { DEFAULT_AUDIO_OPTIONS } from './audio-analysis.model';

describe('audio analysis', () => {
  it('opens the jaw for a synthetic voiced signal and returns a bounded level', () => {
    const samples = Float32Array.from({ length: 256 }, (_, index) => Math.sin(index) * 0.4);
    const frame = analyzeAudioSamples(samples, 0, DEFAULT_AUDIO_OPTIONS);
    expect(frame.rms).toBeGreaterThan(0.2);
    expect(frame.jawOpen).toBeGreaterThan(0);
    expect(frame.jawOpen).toBeLessThanOrEqual(1);
  });

  it('closes immediately below the gate', () => {
    const frame = analyzeAudioSamples(new Float32Array(128), 0.8, DEFAULT_AUDIO_OPTIONS);
    expect(frame.gated).toBe(false);
    expect(frame.jawOpen).toBe(0);
    expect(frame.viseme).toBe('closed');
  });

  it('uses conservative frequency heuristics without claiming phoneme recognition', () => {
    expect(inferApproximateViseme(0.5, 3000)).toBe('wide');
    expect(inferApproximateViseme(0.5, 500)).toBe('rounded');
    expect(inferApproximateViseme(0.5)).toBe('wide');
  });
});

export type AudioViseme = 'closed' | 'open' | 'wide' | 'rounded';

export interface AudioAnalysisOptions {
  gate: number;
  attack: number;
  release: number;
  smoothing: number;
  sensitivity: number;
}

export interface AudioAnalysisFrame {
  rms: number;
  level: number;
  jawOpen: number;
  viseme: AudioViseme;
  gated: boolean;
}

export const DEFAULT_AUDIO_OPTIONS: AudioAnalysisOptions = {
  gate: 0.012,
  attack: 0.65,
  release: 0.18,
  smoothing: 0.35,
  sensitivity: 2.4,
};

import type {
  MotionFrame,
  MotionMetrics,
  MotionObservation,
  MotionProfile,
  MotionSource,
} from './motion-session.model';
import { MOTION_PROFILES } from './motion-session.model';

const clamp = (value: number, low: number, high: number): number =>
  Math.max(low, Math.min(high, value));
const percentile = (values: readonly number[], fraction: number): number => {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * fraction) - 1)] ?? 0;
};

export class MotionScheduler {
  private readonly latest = new Map<MotionSource, MotionObservation>();
  private readonly inferenceSamples: number[] = [];
  private cameraTimes: number[] = [];
  private renderTimes: number[] = [];
  private trackingTimes: number[] = [];
  private dropped = 0;
  private resultAgeMs = 0;
  private profile: MotionProfile = 'hands';
  readonly maxAgeMs: number;

  constructor(maxAgeMs = 250) {
    if (!Number.isFinite(maxAgeMs) || maxAgeMs < 1 || maxAgeMs > 5000)
      throw new RangeError('Motion result validity must be between 1 and 5000 ms.');
    this.maxAgeMs = maxAgeMs;
  }

  setProfile(profile: MotionProfile): void {
    this.profile = profile;
  }

  scheduledSources(): readonly MotionSource[] {
    return MOTION_PROFILES[this.profile].priority;
  }

  submit<T>(observation: MotionObservation<T>): boolean {
    if (
      !Number.isFinite(observation.timestamp) ||
      observation.timestamp < 0 ||
      !Number.isFinite(observation.inferenceMs) ||
      observation.inferenceMs < 0
    ) {
      this.dropped += 1;
      return false;
    }
    if (!MOTION_PROFILES[this.profile].sources.includes(observation.source)) {
      this.dropped += 1;
      return false;
    }
    const previous = this.latest.get(observation.source);
    if (previous && observation.timestamp <= previous.timestamp) {
      this.dropped += 1;
      return false;
    }
    this.latest.set(observation.source, observation);
    this.inferenceSamples.push(observation.inferenceMs);
    if (this.inferenceSamples.length > 120) this.inferenceSamples.shift();
    this.trackTime('tracking', observation.timestamp);
    return true;
  }

  recordCameraFrame(timestamp: number): void {
    this.trackTime('camera', timestamp);
  }
  recordRenderFrame(timestamp: number): void {
    this.trackTime('render', timestamp);
  }

  createFrame(timestamp: number): MotionFrame | undefined {
    if (!Number.isFinite(timestamp) || timestamp < 0) return undefined;
    const observations: Partial<Record<MotionSource, MotionObservation>> = {};
    const staleSources: MotionSource[] = [];
    for (const source of MOTION_PROFILES[this.profile].sources) {
      const observation = this.latest.get(source);
      if (!observation) continue;
      const age = timestamp - observation.timestamp;
      if (age < 0 || age > this.maxAgeMs) {
        staleSources.push(source);
        continue;
      }
      observations[source] = observation;
      this.resultAgeMs = age;
    }
    return { timestamp, profile: this.profile, observations, staleSources };
  }

  metrics(): MotionMetrics {
    return {
      cameraFps: this.rate(this.cameraTimes),
      renderFps: this.rate(this.renderTimes),
      trackingFps: this.rate(this.trackingTimes),
      inferenceP50Ms: percentile(this.inferenceSamples, 0.5),
      inferenceP95Ms: percentile(this.inferenceSamples, 0.95),
      droppedFrames: this.dropped,
      estimatedResultAgeMs: this.resultAgeMs,
    };
  }

  reset(): void {
    this.latest.clear();
    this.inferenceSamples.length = 0;
    this.cameraTimes = [];
    this.renderTimes = [];
    this.trackingTimes = [];
    this.dropped = 0;
    this.resultAgeMs = 0;
  }

  private trackTime(kind: 'camera' | 'render' | 'tracking', timestamp: number): void {
    if (!Number.isFinite(timestamp) || timestamp < 0) return;
    const series =
      kind === 'camera'
        ? this.cameraTimes
        : kind === 'render'
          ? this.renderTimes
          : this.trackingTimes;
    if (series.length && timestamp <= (series.at(-1) ?? 0)) {
      this.dropped += 1;
      return;
    }
    series.push(timestamp);
    if (series.length > 120) series.shift();
  }

  private rate(times: readonly number[]): number {
    if (times.length < 2) return 0;
    const elapsed = (times.at(-1) ?? 0) - (times[0] ?? 0);
    return elapsed > 0 ? clamp(((times.length - 1) * 1000) / elapsed, 0, 1000) : 0;
  }
}

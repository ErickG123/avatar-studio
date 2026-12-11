import type { NormalizedHandLandmark } from '../tracking/hand-tracking.model';
import type {
  GestureEvent,
  GestureHandSample,
  GestureId,
  GestureOptions,
} from './gesture-engine.model';
import { DEFAULT_GESTURE_OPTIONS } from './gesture-engine.model';

const clamp = (value: number, low: number, high: number): number =>
  Math.max(low, Math.min(high, value));
const distance = (a: NormalizedHandLandmark, b: NormalizedHandLandmark): number =>
  Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

function validSample(sample: GestureHandSample): boolean {
  return (
    Number.isFinite(sample.timestamp) &&
    sample.timestamp >= 0 &&
    Number.isFinite(sample.confidence) &&
    sample.confidence >= 0 &&
    sample.confidence <= 1 &&
    sample.landmarks.length === 21 &&
    Array.from({ length: 21 }, (_, index) => sample.landmarks[index]).every(
      (point) =>
        !!point &&
        [point.x, point.y, point.z].every(Number.isFinite) &&
        point.x >= 0 &&
        point.x <= 1 &&
        point.y >= 0 &&
        point.y <= 1,
    )
  );
}

function classify(
  sample: GestureHandSample,
  sensitivity: number,
): { gesture: GestureId; confidence: number } | undefined {
  const points = sample.landmarks;
  const point = (index: number): NormalizedHandLandmark | undefined => points[index];
  const wrist = point(0);
  const indexMcp = point(5);
  const littleMcp = point(17);
  const thumbTip = point(4);
  const indexTip = point(8);
  if (!wrist || !indexMcp || !littleMcp || !thumbTip || !indexTip) return undefined;
  const palmWidth = distance(indexMcp, littleMcp);
  if (!wrist || !Number.isFinite(palmWidth) || palmWidth < 0.015) return undefined;
  const pinchRatio = distance(thumbTip, indexTip) / palmWidth;
  if (pinchRatio < 0.52 / sensitivity)
    return { gesture: 'pinch', confidence: clamp(1 - pinchRatio / (0.8 / sensitivity), 0, 1) };
  const fingerData = [
    { tip: 8, pip: 6 },
    { tip: 12, pip: 10 },
    { tip: 16, pip: 14 },
    { tip: 20, pip: 18 },
  ] as const;
  const extension = fingerData.map(({ tip, pip }) => {
    const pipPoint = point(pip);
    const tipPoint = point(tip);
    if (!pipPoint || !tipPoint) return 0;
    const pipRatio = distance(wrist, pipPoint) / palmWidth;
    const tipRatio = distance(wrist, tipPoint) / palmWidth;
    return clamp((tipRatio - pipRatio - 0.08) * 2.5 * sensitivity, 0, 1);
  });
  const [index, middle, ring, little] = extension;
  if (index === undefined || middle === undefined || ring === undefined || little === undefined)
    return undefined;
  if (index > 0.72 && middle > 0.72 && ring < 0.34 && little < 0.34)
    return { gesture: 'v-sign', confidence: (index + middle + 1 - ring - little) / 4 };
  if (index > 0.72 && middle < 0.34 && ring < 0.34 && little < 0.34)
    return { gesture: 'point', confidence: (index + (1 - middle) + (1 - ring) + (1 - little)) / 4 };
  const average = (index + middle + ring + little) / 4;
  if (average < 0.22) return { gesture: 'fist', confidence: 1 - average };
  if (average > 0.78) return { gesture: 'open-palm', confidence: average };
  return undefined;
}

export class GestureRecognizer {
  private options: GestureOptions = DEFAULT_GESTURE_OPTIONS;
  private active: GestureId | undefined;
  private candidate: GestureId | undefined;
  private candidateSince = 0;
  private lastTimestamp = -1;
  private cooldownUntil = 0;
  private readonly wristHistory: { timestamp: number; x: number }[] = [];
  private fistCompletedAt: number | undefined;

  setOptions(options: GestureOptions): void {
    if (
      ![
        options.sensitivity,
        options.dwellMs,
        options.cooldownMs,
        options.confidenceThreshold,
      ].every(Number.isFinite) ||
      options.sensitivity < 0.5 ||
      options.sensitivity > 2 ||
      options.dwellMs < 0 ||
      options.dwellMs > 2000 ||
      options.cooldownMs < 0 ||
      options.cooldownMs > 5000 ||
      options.confidenceThreshold < 0 ||
      options.confidenceThreshold > 1
    )
      throw new RangeError('Gesture options are outside supported bounds.');
    this.options = { ...options };
  }

  update(sample: GestureHandSample | undefined, timestamp: number): readonly GestureEvent[] {
    if (!Number.isFinite(timestamp) || timestamp < 0 || timestamp <= this.lastTimestamp) return [];
    this.lastTimestamp = timestamp;
    if (
      !sample ||
      !validSample(sample) ||
      sample.timestamp !== timestamp ||
      sample.confidence < this.options.confidenceThreshold
    )
      return this.cancel(timestamp, sample?.handedness, 'tracking-lost');
    const wave = this.detectWave(sample);
    let detected = classify(sample, this.options.sensitivity);
    if (wave && detected?.gesture === 'open-palm')
      detected = { gesture: 'wave', confidence: Math.min(detected.confidence, wave) };
    const events: GestureEvent[] = [];
    if (this.active && detected?.gesture === this.active) {
      events.push(this.event(this.active, 'update', sample, detected.confidence));
      return events;
    }
    if (this.active) {
      const previous = this.active;
      events.push(
        this.event(
          previous,
          'end',
          sample,
          detected?.confidence ?? 0,
          detected ? 'replaced' : 'released',
        ),
      );
      if (previous === 'fist') this.fistCompletedAt = timestamp;
      this.active = undefined;
      this.cooldownUntil = timestamp + this.options.cooldownMs;
    }
    if (
      detected?.gesture === 'open-palm' &&
      this.fistCompletedAt !== undefined &&
      timestamp - this.fistCompletedAt <= 1500
    )
      detected = { gesture: 'pose-sequence', confidence: detected.confidence };
    if (
      !detected ||
      detected.confidence < this.options.confidenceThreshold ||
      timestamp < this.cooldownUntil
    ) {
      this.candidate = undefined;
      return events;
    }
    if (this.candidate !== detected.gesture) {
      this.candidate = detected.gesture;
      this.candidateSince = timestamp;
    }
    if (timestamp - this.candidateSince < this.options.dwellMs) return events;
    this.active = detected.gesture;
    this.candidate = undefined;
    events.push(this.event(this.active, 'begin', sample, detected.confidence));
    return events;
  }

  reset(timestamp = Math.max(0, this.lastTimestamp + 1)): readonly GestureEvent[] {
    return this.cancel(timestamp, undefined, 'tracking-lost');
  }

  private detectWave(sample: GestureHandSample): number | undefined {
    const wrist = sample.landmarks[0];
    if (!wrist) return undefined;
    this.wristHistory.push({ timestamp: sample.timestamp, x: wrist.x });
    while (
      this.wristHistory.length &&
      sample.timestamp - (this.wristHistory[0]?.timestamp ?? sample.timestamp) > 900
    )
      this.wristHistory.shift();
    if (this.wristHistory.length < 7) return undefined;
    let reversals = 0;
    let previousSign = 0;
    for (let index = 1; index < this.wristHistory.length; index += 1) {
      const delta = (this.wristHistory[index]?.x ?? 0) - (this.wristHistory[index - 1]?.x ?? 0);
      const sign = Math.sign(delta);
      if (sign && previousSign && sign !== previousSign) reversals += 1;
      if (sign) previousSign = sign;
    }
    const xs = this.wristHistory.map(({ x }) => x);
    const amplitude = Math.max(...xs) - Math.min(...xs);
    return reversals >= 3 && amplitude > 0.08 ? clamp(0.65 + amplitude, 0, 1) : undefined;
  }

  private cancel(
    timestamp: number,
    handedness: GestureHandSample['handedness'] | undefined,
    reason: 'tracking-lost',
  ): readonly GestureEvent[] {
    this.candidate = undefined;
    this.wristHistory.length = 0;
    this.fistCompletedAt = undefined;
    if (!this.active) return [];
    const gesture = this.active;
    this.active = undefined;
    this.cooldownUntil = timestamp + this.options.cooldownMs;
    return [
      {
        gesture,
        phase: 'end',
        timestamp,
        confidence: 0,
        handedness: handedness ?? 'Right',
        reason,
      },
    ];
  }

  private event(
    gesture: GestureId,
    phase: GestureEvent['phase'],
    sample: GestureHandSample,
    confidence: number,
    reason?: GestureEvent['reason'],
  ): GestureEvent {
    return {
      gesture,
      phase,
      timestamp: sample.timestamp,
      confidence: clamp(confidence, 0, 1),
      handedness: sample.handedness,
      ...(reason ? { reason } : {}),
    };
  }
}

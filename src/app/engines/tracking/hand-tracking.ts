import type { HandTrackingFrame, HandednessLabel, TrackedHand } from './hand-tracking.model';

export const HAND_LANDMARK_COUNT = 21;
export const HAND_CONNECTIONS: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [17, 18],
  [18, 19],
  [19, 20],
  [0, 17],
];

export function validateHandFrame(frame: HandTrackingFrame): readonly string[] {
  const issues: string[] = [];
  if (!Number.isFinite(frame.timestamp) || frame.timestamp < 0)
    issues.push('Frame timestamp must be finite and non-negative.');
  if (
    !Number.isFinite(frame.width) ||
    frame.width <= 0 ||
    !Number.isFinite(frame.height) ||
    frame.height <= 0
  )
    issues.push('Frame dimensions must be positive and finite.');
  if (!Number.isFinite(frame.inferenceMs) || frame.inferenceMs < 0)
    issues.push('Inference time must be finite and non-negative.');
  if (frame.hands.length > 2) issues.push('Hand Landmarker must return no more than two hands.');
  const ids = new Set<number>();
  for (const hand of frame.hands) {
    if (ids.has(hand.trackId)) issues.push(`Duplicate track id ${hand.trackId}.`);
    ids.add(hand.trackId);
    if (hand.handedness !== 'Left' && hand.handedness !== 'Right')
      issues.push('Handedness must use the anatomical label returned by the provider.');
    if (
      !Number.isFinite(hand.handednessScore) ||
      hand.handednessScore < 0 ||
      hand.handednessScore > 1
    )
      issues.push('Handedness score must be in [0, 1].');
    if (
      hand.landmarks.length !== HAND_LANDMARK_COUNT ||
      hand.worldLandmarks.length !== HAND_LANDMARK_COUNT
    )
      issues.push(`Each hand needs ${HAND_LANDMARK_COUNT} normalized and world landmarks.`);
    for (const point of hand.landmarks)
      if (
        ![point.x, point.y, point.z].every(Number.isFinite) ||
        point.x < 0 ||
        point.x > 1 ||
        point.y < 0 ||
        point.y > 1
      )
        issues.push('Normalized hand landmarks must be finite and inside the image frame.');
    for (const point of hand.worldLandmarks)
      if (![point.x, point.y, point.z].every(Number.isFinite))
        issues.push('World landmarks must be finite.');
  }
  return issues;
}

interface PreviousTrack {
  readonly id: number;
  readonly wrist: { readonly x: number; readonly y: number };
}

export class TemporalHandAssociator {
  private previous: PreviousTrack[] = [];
  private nextId = 1;

  associate(hands: readonly Omit<TrackedHand, 'trackId'>[]): readonly TrackedHand[] {
    const available = new Set(this.previous.map((track) => track.id));
    const next: PreviousTrack[] = [];
    const result = hands.map((hand) => {
      const wrist = hand.landmarks[0] ?? { x: 0.5, y: 0.5, z: 0 };
      const closest = this.previous
        .filter((track) => available.has(track.id))
        .map((track) => ({
          track,
          distance: Math.hypot(track.wrist.x - wrist.x, track.wrist.y - wrist.y),
        }))
        .sort((a, b) => a.distance - b.distance)[0];
      const trackId = closest && closest.distance <= 0.18 ? closest.track.id : this.nextId++;
      available.delete(trackId);
      next.push({ id: trackId, wrist: { x: wrist.x, y: wrist.y } });
      return { ...hand, trackId };
    });
    this.previous = next;
    return result;
  }

  reset(): void {
    this.previous = [];
    this.nextId = 1;
  }
}

export function handednessLabel(value: string): HandednessLabel | undefined {
  if (value === 'Left' || value === 'Right') return value;
  return undefined;
}

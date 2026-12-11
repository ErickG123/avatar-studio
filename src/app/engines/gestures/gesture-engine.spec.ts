import { describe, expect, it } from 'vitest';
import type { GestureHandSample, GestureId } from './gesture-engine.model';
import { GestureRecognizer } from './gesture-engine';
import {
  DEFAULT_GESTURE_BINDINGS,
  GESTURE_BINDINGS_STORAGE_KEY,
  isValidGestureBindingDocument,
  loadGestureBindings,
  setGestureBindingEnabled,
} from './gesture-bindings.model';

function fixture(gesture: GestureId, timestamp: number): GestureHandSample {
  const points = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
  points[0] = { x: 0.5, y: 0.8, z: 0 };
  for (const [mcp, pip, dip, tip, x] of [
    [5, 6, 7, 8, 0.34],
    [9, 10, 11, 12, 0.46],
    [13, 14, 15, 16, 0.62],
    [17, 18, 19, 20, 0.74],
  ]) {
    const extended =
      gesture === 'open-palm' ||
      gesture === 'wave' ||
      (gesture === 'v-sign' && (tip === 8 || tip === 12)) ||
      (gesture === 'point' && tip === 8) ||
      (gesture === 'pinch' && tip === 8);
    points[mcp] = { x, y: 0.59, z: 0 };
    points[pip] = { x, y: extended ? 0.4 : 0.55, z: 0 };
    points[dip] = { x, y: extended ? 0.28 : 0.54, z: 0 };
    points[tip] = { x, y: extended ? 0.16 : 0.55, z: 0 };
  }
  points[4] =
    gesture === 'pinch'
      ? { x: 0.51, y: 0.16, z: 0 }
      : gesture === 'fist'
        ? { x: 0.1, y: 0.5, z: 0 }
        : { x: 0.22, y: 0.6, z: 0 };
  if (gesture === 'pinch') points[8] = { x: 0.5, y: 0.16, z: 0 };
  return { timestamp, handedness: 'Right', confidence: 0.96, landmarks: points };
}

describe('GestureRecognizer', () => {
  it.each(['pinch', 'fist', 'open-palm', 'v-sign', 'point'] as const)(
    'recognizes %s from normalized landmarks after dwell',
    (gesture) => {
      const recognizer = new GestureRecognizer();
      const events = [
        ...recognizer.update(fixture(gesture, 0), 0),
        ...recognizer.update(fixture(gesture, 130), 130),
      ];
      expect(events.at(-1)).toMatchObject({ gesture, phase: 'begin' });
    },
  );

  it('uses begin/update/end without repeated begin, applies cooldown, and cancels on lost tracking', () => {
    const recognizer = new GestureRecognizer();
    expect(recognizer.update(fixture('fist', 0), 0)).toEqual([]);
    expect(recognizer.update(fixture('fist', 130), 130)[0]?.phase).toBe('begin');
    expect(recognizer.update(fixture('fist', 180), 180)[0]?.phase).toBe('update');
    expect(recognizer.update(undefined, 200)[0]).toMatchObject({
      gesture: 'fist',
      phase: 'end',
      reason: 'tracking-lost',
    });
    expect(recognizer.update(fixture('open-palm', 250), 250)).toEqual([]);
  });

  it('does not classify a low-confidence frame or an ambiguous mixed pose', () => {
    const recognizer = new GestureRecognizer();
    const ambiguous = fixture('open-palm', 100).landmarks.map((point, index) =>
      [8, 16, 20].includes(index) ? { ...point, y: 0.55 } : point,
    );
    expect(recognizer.update({ ...fixture('open-palm', 100), confidence: 0.2 }, 100)).toEqual([]);
    expect(recognizer.update({ ...fixture('open-palm', 200), landmarks: ambiguous }, 200)).toEqual(
      [],
    );
  });

  it('recognizes a fist-to-open sequence and rejects malformed/low-confidence frames', () => {
    const recognizer = new GestureRecognizer();
    recognizer.update(fixture('fist', 0), 0);
    recognizer.update(fixture('fist', 130), 130);
    recognizer.update(fixture('open-palm', 200), 200);
    recognizer.update(fixture('open-palm', 500), 500);
    const events = recognizer.update(fixture('open-palm', 630), 630);
    expect(
      events.some((event) => event.gesture === 'pose-sequence' && event.phase === 'begin'),
    ).toBe(true);
    expect(recognizer.update({ ...fixture('open-palm', 650), confidence: 0.1 }, 650)).toMatchObject(
      [{ phase: 'end', reason: 'tracking-lost' }],
    );
    expect(recognizer.update({ ...fixture('open-palm', 700), landmarks: [] }, 700)).toEqual([]);
  });
});

describe('Gesture bindings', () => {
  it('validates safe application actions and rejects OS/external command payloads', () => {
    expect(isValidGestureBindingDocument(DEFAULT_GESTURE_BINDINGS)).toBe(true);
    expect(
      isValidGestureBindingDocument({
        schemaVersion: 1,
        bindings: [
          { gesture: 'wave', enabled: true, action: { type: 'shell', command: 'rm -rf' } },
        ],
      }),
    ).toBe(false);
    expect(
      isValidGestureBindingDocument({
        schemaVersion: 1,
        bindings: [
          {
            gesture: 'pose-sequence',
            enabled: true,
            action: { type: 'toggle-recording', requiresConfirmation: false },
          },
        ],
      }),
    ).toBe(false);
  });

  it('loads local defaults, persists disabled state shape, and falls back on corrupt storage', () => {
    const storage = {
      data: new Map<string, string>(),
      getItem(key: string) {
        return this.data.get(key) ?? null;
      },
      setItem(key: string, value: string) {
        this.data.set(key, value);
      },
      removeItem(key: string) {
        this.data.delete(key);
      },
    };
    expect(loadGestureBindings(storage).document).toEqual(DEFAULT_GESTURE_BINDINGS);
    const disabled = setGestureBindingEnabled(DEFAULT_GESTURE_BINDINGS, 'wave', false);
    storage.setItem(GESTURE_BINDINGS_STORAGE_KEY, JSON.stringify(disabled));
    expect(
      loadGestureBindings(storage).document.bindings.find((item) => item.gesture === 'wave')
        ?.enabled,
    ).toBe(false);
    storage.setItem(GESTURE_BINDINGS_STORAGE_KEY, '{broken');
    expect(loadGestureBindings(storage).document).toEqual(DEFAULT_GESTURE_BINDINGS);
  });
});

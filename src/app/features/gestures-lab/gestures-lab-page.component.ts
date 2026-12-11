import { Component, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { GestureRecognizer } from '../../engines/gestures/gesture-engine';
import type {
  ApplicationAction,
  GestureBinding,
  GestureBindingDocument,
  GestureEvent,
  GestureHandSample,
  GestureId,
} from '../../engines/gestures/gesture-engine.model';
import {
  DEFAULT_GESTURE_BINDINGS,
  loadGestureBindings,
  setGestureBindingEnabled,
} from '../../engines/gestures/gesture-bindings.model';

const GESTURES: readonly GestureId[] = [
  'pinch',
  'fist',
  'open-palm',
  'v-sign',
  'point',
  'wave',
  'pose-sequence',
];
const ACTION_TYPES: readonly ApplicationAction['type'][] = [
  'set-expression',
  'set-camera-view',
  'set-background',
  'toggle-effect',
  'apply-pose',
  'toggle-recording',
];

@Component({
  selector: 'af-gestures-lab-page',
  imports: [DecimalPipe, TranslocoPipe],
  templateUrl: './gestures-lab-page.component.html',
  styleUrl: './gestures-lab-page.component.scss',
})
export class GesturesLabPageComponent {
  readonly gestures = GESTURES;
  readonly actionTypes = ACTION_TYPES;
  readonly bindings = signal<GestureBindingDocument>(DEFAULT_GESTURE_BINDINGS);
  readonly storageAvailable = signal(true);
  readonly sensitivity = signal(1);
  readonly history = signal<readonly GestureEvent[]>([]);
  readonly message = signal('');
  private readonly recognizer = new GestureRecognizer();

  constructor() {
    try {
      const state = loadGestureBindings(window.localStorage);
      this.bindings.set(state.document);
      this.storageAvailable.set(state.storageAvailable);
    } catch {
      this.storageAvailable.set(false);
    }
  }

  runFixture(gesture: GestureId): void {
    if (gesture === 'wave') {
      this.message.set('gesturesLab.waveManual');
      return;
    }
    const recognizer = new GestureRecognizer();
    recognizer.setOptions({
      sensitivity: this.sensitivity(),
      dwellMs: 100,
      cooldownMs: 100,
      confidenceThreshold: 0.6,
    });
    if (gesture === 'pose-sequence') {
      const fist = createFixture('fist', 100);
      const events = [
        ...recognizer.update(fist, 100),
        ...recognizer.update({ ...fist, timestamp: 220 }, 220),
        ...recognizer.update(createFixture('open-palm', 320), 320),
        ...recognizer.update(createFixture('open-palm', 620), 620),
        ...recognizer.update(createFixture('open-palm', 750), 750),
      ];
      this.appendHistory(events);
      this.message.set(
        events.some((event) => event.gesture === 'pose-sequence' && event.phase === 'begin')
          ? 'gesturesLab.fixtureRecognized'
          : 'gesturesLab.fixtureNoGesture',
      );
      return;
    }
    const start: GestureHandSample = createFixture(gesture, 100);
    const events = [
      ...recognizer.update(start, start.timestamp),
      ...recognizer.update({ ...start, timestamp: 220 }, 220),
    ];
    this.appendHistory(events);
    this.message.set(
      events.some((event) => event.phase === 'begin')
        ? 'gesturesLab.fixtureRecognized'
        : 'gesturesLab.fixtureNoGesture',
    );
  }

  runLossFixture(): void {
    const recognizer = new GestureRecognizer();
    const sample = createFixture('fist', 100);
    recognizer.update(sample, 100);
    const begin = recognizer.update({ ...sample, timestamp: 220 }, 220);
    const end = recognizer.update(undefined, 250);
    this.appendHistory([...begin, ...end]);
    this.message.set('gesturesLab.lossCancelled');
  }

  setSensitivity(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    const value = Number(event.target.value);
    if (Number.isFinite(value) && value >= 0.5 && value <= 2) this.sensitivity.set(value);
  }

  toggle(binding: GestureBinding, event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    this.save(setGestureBindingEnabled(this.bindings(), binding.gesture, event.target.checked));
  }

  setAction(gesture: GestureId, event: Event): void {
    if (!(event.target instanceof HTMLSelectElement)) return;
    const value = event.target.value;
    if (!isActionType(value)) return;
    const type = value;
    const action: ApplicationAction =
      type === 'set-expression'
        ? { type, expression: 'happy' }
        : type === 'set-camera-view'
          ? { type, view: 'front' }
          : type === 'set-background'
            ? { type, background: 'studio' }
            : type === 'toggle-effect'
              ? { type, effect: 'grid' }
              : type === 'apply-pose'
                ? { type, pose: 'neutral' }
                : { type: 'toggle-recording', requiresConfirmation: true };
    this.save({
      schemaVersion: 1,
      bindings: this.bindings().bindings.map((binding) =>
        binding.gesture === gesture ? { ...binding, action } : binding,
      ),
    });
  }

  clearHistory(): void {
    this.history.set([]);
    this.message.set('');
  }

  private save(document: GestureBindingDocument): void {
    this.bindings.set(document);
    try {
      window.localStorage.setItem('avatarforge.gesture-bindings.v1', JSON.stringify(document));
      this.storageAvailable.set(true);
    } catch {
      this.storageAvailable.set(false);
      this.message.set('gesturesLab.storageError');
    }
  }

  private appendHistory(events: readonly GestureEvent[]): void {
    this.history.update((history) => [...events, ...history].slice(0, 30));
  }
}

function isActionType(value: string): value is ApplicationAction['type'] {
  return ACTION_TYPES.some((type) => type === value);
}

function createFixture(gesture: GestureId, timestamp: number): GestureHandSample {
  const landmarks = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
  landmarks[0] = { x: 0.5, y: 0.8, z: 0 };
  const chains = [
    [5, 6, 7, 8, 0.34],
    [9, 10, 11, 12, 0.46],
    [13, 14, 15, 16, 0.62],
    [17, 18, 19, 20, 0.74],
  ] as const;
  for (const [mcp, pip, dip, tip, x] of chains) {
    const extended =
      gesture === 'open-palm' ||
      gesture === 'wave' ||
      (gesture === 'v-sign' && (tip === 8 || tip === 12)) ||
      (gesture === 'point' && tip === 8) ||
      (gesture === 'pinch' && tip === 8);
    landmarks[mcp] = { x, y: 0.59, z: 0 };
    landmarks[pip] = { x, y: extended ? 0.4 : 0.55, z: 0 };
    landmarks[dip] = { x, y: extended ? 0.28 : 0.54, z: 0 };
    landmarks[tip] = { x, y: extended ? 0.16 : 0.55, z: 0 };
  }
  landmarks[4] =
    gesture === 'pinch'
      ? { x: 0.51, y: 0.16, z: 0 }
      : gesture === 'fist'
        ? { x: 0.1, y: 0.5, z: 0 }
        : { x: 0.22, y: 0.6, z: 0 };
  if (gesture === 'pinch') landmarks[8] = { x: 0.5, y: 0.16, z: 0 };
  return { timestamp, handedness: 'Right', confidence: 0.96, landmarks };
}

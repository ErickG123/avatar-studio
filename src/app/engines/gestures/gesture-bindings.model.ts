import type { GestureBinding, GestureBindingDocument } from './gesture-engine.model';

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export const GESTURE_BINDINGS_STORAGE_KEY = 'avatarforge.gesture-bindings.v1';
export const DEFAULT_GESTURE_BINDINGS: GestureBindingDocument = {
  schemaVersion: 1,
  bindings: [
    { gesture: 'pinch', action: { type: 'set-expression', expression: 'happy' }, enabled: false },
    { gesture: 'fist', action: { type: 'apply-pose', pose: 'fist' }, enabled: false },
    { gesture: 'open-palm', action: { type: 'apply-pose', pose: 'open' }, enabled: false },
    { gesture: 'v-sign', action: { type: 'apply-pose', pose: 'vSign' }, enabled: false },
    { gesture: 'point', action: { type: 'apply-pose', pose: 'point' }, enabled: false },
    { gesture: 'wave', action: { type: 'set-camera-view', view: 'front' }, enabled: false },
    {
      gesture: 'pose-sequence',
      action: { type: 'toggle-recording', requiresConfirmation: true },
      enabled: false,
    },
  ],
};

export interface GestureBindingState {
  readonly document: GestureBindingDocument;
  readonly storageAvailable: boolean;
}

export function isValidGestureBindingDocument(value: unknown): value is GestureBindingDocument {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  if (record['schemaVersion'] !== 1 || !Array.isArray(record['bindings'])) return false;
  const gestures = new Set<string>();
  for (const entry of record['bindings']) {
    if (!entry || typeof entry !== 'object') return false;
    const binding = entry as Record<string, unknown>;
    if (
      typeof binding['gesture'] !== 'string' ||
      typeof binding['enabled'] !== 'boolean' ||
      gestures.has(binding['gesture'])
    )
      return false;
    if (
      !['pinch', 'fist', 'open-palm', 'v-sign', 'point', 'wave', 'pose-sequence'].includes(
        binding['gesture'],
      )
    )
      return false;
    if (!isValidAction(binding['action'])) return false;
    gestures.add(binding['gesture']);
  }
  return true;
}

function isValidAction(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const action = value as Record<string, unknown>;
  switch (action['type']) {
    case 'set-expression':
      return ['neutral', 'happy', 'surprised'].includes(String(action['expression']));
    case 'set-camera-view':
      return ['front', 'side', 'back', 'threeQuarter'].includes(String(action['view']));
    case 'set-background':
      return ['studio', 'gradient', 'transparent'].includes(String(action['background']));
    case 'toggle-effect':
      return ['grid', 'axes', 'shadows'].includes(String(action['effect']));
    case 'apply-pose':
      return ['neutral', 'open', 'fist', 'point', 'vSign'].includes(String(action['pose']));
    case 'toggle-recording':
      return action['requiresConfirmation'] === true;
    default:
      return false;
  }
}

export function loadGestureBindings(storage: StorageLike): GestureBindingState {
  try {
    const raw = storage.getItem(GESTURE_BINDINGS_STORAGE_KEY);
    if (!raw) return { document: DEFAULT_GESTURE_BINDINGS, storageAvailable: true };
    const parsed: unknown = JSON.parse(raw);
    return {
      document: isValidGestureBindingDocument(parsed) ? parsed : DEFAULT_GESTURE_BINDINGS,
      storageAvailable: true,
    };
  } catch {
    return { document: DEFAULT_GESTURE_BINDINGS, storageAvailable: false };
  }
}

export function setGestureBindingEnabled(
  document: GestureBindingDocument,
  gesture: GestureBinding['gesture'],
  enabled: boolean,
): GestureBindingDocument {
  return {
    schemaVersion: 1,
    bindings: document.bindings.map((binding) =>
      binding.gesture === gesture ? { ...binding, enabled } : binding,
    ),
  };
}

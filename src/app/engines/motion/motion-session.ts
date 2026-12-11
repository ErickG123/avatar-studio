import type { MotionProfile, MotionSessionState } from './motion-session.model';
import { MotionScheduler } from './motion-scheduler';

export class MotionSessionController {
  readonly scheduler: MotionScheduler;
  private generation = 0;
  private disposeResources: (() => void) | undefined;
  private calibrationKey = '';
  private _state: MotionSessionState = 'idle';

  constructor(maxAgeMs = 250) {
    this.scheduler = new MotionScheduler(maxAgeMs);
  }

  get state(): MotionSessionState {
    return this._state;
  }

  async start(initialize: () => Promise<() => void>): Promise<boolean> {
    if (this._state === 'starting' || this._state === 'running') return false;
    const token = ++this.generation;
    this._state = 'starting';
    try {
      const dispose = await initialize();
      if (token !== this.generation || this._state !== 'starting') {
        dispose();
        return false;
      }
      this.disposeResources = dispose;
      this._state = 'running';
      return true;
    } catch {
      if (token === this.generation) this._state = 'error';
      return false;
    }
  }

  pause(): void {
    if (this._state === 'running') this._state = 'paused';
  }
  resume(): void {
    if (this._state === 'paused') this._state = 'running';
  }

  setProfile(profile: MotionProfile): void {
    this.scheduler.setProfile(profile);
  }

  setCalibrationKey(avatarId: string, profile: MotionProfile): boolean {
    const key = `${avatarId.trim()}::${profile}`;
    if (!avatarId.trim()) throw new TypeError('Avatar id is required for calibration.');
    if (key === this.calibrationKey) return false;
    this.calibrationKey = key;
    this.scheduler.reset();
    return true;
  }

  async stop(): Promise<void> {
    if (this._state === 'idle') return;
    this._state = 'stopping';
    this.generation += 1;
    const dispose = this.disposeResources;
    this.disposeResources = undefined;
    try {
      dispose?.();
    } finally {
      this.scheduler.reset();
      this._state = 'idle';
    }
  }
}

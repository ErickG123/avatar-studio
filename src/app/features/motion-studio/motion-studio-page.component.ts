import { Component, signal } from '@angular/core';
import type { OnDestroy } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { MotionSessionController } from '../../engines/motion/motion-session';
import type {
  MotionMetrics,
  MotionProfile,
  MotionSource,
} from '../../engines/motion/motion-session.model';

const REPLAY_SOURCES: Readonly<Record<MotionProfile, readonly MotionSource[]>> = {
  hands: ['hands'],
  face: ['face'],
  'upper-body': ['hands', 'pose'],
  complete: ['hands', 'pose', 'face'],
};

@Component({
  selector: 'af-motion-studio-page',
  imports: [DecimalPipe, TranslocoPipe],
  templateUrl: './motion-studio-page.component.html',
  styleUrl: './motion-studio-page.component.scss',
})
export class MotionStudioPageComponent implements OnDestroy {
  private readonly session = new MotionSessionController(250);
  readonly profiles: readonly MotionProfile[] = ['hands', 'face', 'upper-body', 'complete'];
  readonly profile = signal<MotionProfile>('hands');
  readonly state = signal(this.session.state);
  readonly frameCount = signal(0);
  readonly metrics = signal<MotionMetrics>(this.session.scheduler.metrics());
  readonly activeSources = signal<readonly MotionSource[]>([]);
  readonly replay = signal(false);
  private timer: ReturnType<typeof setInterval> | undefined;
  private replayTick = 0;
  private replayEpoch = 0;

  async startReplay(): Promise<void> {
    this.stopTimer();
    const selected = this.profile();
    this.session.setProfile(selected);
    this.session.setCalibrationKey('procedural-mascot-v1', selected);
    const started = await this.session.start(async () => () => {});
    if (!started) return;
    this.state.set(this.session.state);
    this.replay.set(true);
    this.replayTick = 0;
    this.replayEpoch = performance.now();
    this.activeSources.set(REPLAY_SOURCES[selected]);
    this.timer = setInterval(() => this.advanceReplay(), 33);
  }

  pause(): void {
    if (this.session.state === 'paused') {
      this.session.resume();
      this.state.set(this.session.state);
      this.timer = setInterval(() => this.advanceReplay(), 33);
    } else {
      this.session.pause();
      this.state.set(this.session.state);
      this.stopTimer();
    }
  }

  stop(): void {
    this.stopTimer();
    void this.session.stop();
    this.state.set('idle');
    this.replay.set(false);
    this.activeSources.set([]);
    this.frameCount.set(0);
    this.metrics.set(this.session.scheduler.metrics());
  }

  selectProfile(profile: MotionProfile): void {
    if (this.state() !== 'idle') return;
    this.profile.set(profile);
  }

  onProfileChange(event: Event): void {
    if (!(event.target instanceof HTMLSelectElement)) return;
    const value = event.target.value;
    if (value === 'hands' || value === 'face' || value === 'upper-body' || value === 'complete')
      this.selectProfile(value);
  }

  ngOnDestroy(): void {
    this.stop();
  }

  private advanceReplay(): void {
    if (this.session.state !== 'running') return;
    const now = this.replayEpoch + this.replayTick * 33;
    this.session.scheduler.recordRenderFrame(now);
    for (const [index, source] of REPLAY_SOURCES[this.profile()].entries()) {
      this.session.scheduler.submit({
        source,
        timestamp: now - index * 4,
        inferenceMs: [8.5, 12.2, 6.4][index] ?? 9,
        data: { fixtureIndex: this.replayTick % 120, phase: Math.sin(this.replayTick / 12) },
      });
    }
    this.session.scheduler.createFrame(now);
    this.frameCount.update((count) => count + 1);
    this.replayTick += 1;
    this.metrics.set(this.session.scheduler.metrics());
  }

  private stopTimer(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }
}

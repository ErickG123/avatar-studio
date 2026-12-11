import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import type { OnDestroy } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { MotionRecordingStore } from '../../core/storage/motion-recording.store';
import type { MotionRecordingSummary } from '../../core/storage/motion-recording.store';
import {
  parseMotionRecording,
  sampleMotionRecording,
  trimMotionRecording,
} from '../../engines/recording/motion-recording';
import type {
  MotionPoseFrame,
  MotionRecording,
} from '../../engines/recording/motion-recording.model';
import {
  MAX_RECORDING_BYTES,
  MAX_RECORDING_DURATION_MS,
} from '../../engines/recording/motion-recording.model';

const SAMPLE_INTERVAL_MS = 100;
const CHUNK_FRAME_COUNT = 10;

@Component({
  selector: 'af-recordings-page',
  imports: [DatePipe, DecimalPipe, TranslocoPipe],
  templateUrl: './recordings-page.component.html',
  styleUrl: './recordings-page.component.scss',
})
export class RecordingsPageComponent implements OnDestroy {
  private readonly store = new MotionRecordingStore();
  private timer: number | undefined;
  private playTimer: number | undefined;
  private startedAt = 0;
  private recordingId = '';
  private chunkIndex = 0;
  private pendingFrames: MotionPoseFrame[] = [];
  private pendingBytes = 0;
  private writeQueue: Promise<void> = Promise.resolve();
  private playStartedAt = 0;
  private playOffset = 0;
  readonly summaries = signal<MotionRecordingSummary[]>([]);
  readonly active = signal(false);
  readonly playing = signal(false);
  readonly elapsedMs = signal(0);
  readonly yaw = signal(0);
  readonly pitch = signal(0);
  readonly jawOpen = signal(0);
  readonly selected = signal<MotionRecording | undefined>(undefined);
  readonly cursorMs = signal(0);
  readonly playbackRate = signal(1);
  readonly looping = signal(false);
  readonly trimInMs = signal(0);
  readonly trimOutMs = signal(0);
  readonly message = signal('');
  readonly currentPose = signal('');
  readonly maximumDuration = MAX_RECORDING_DURATION_MS;

  constructor() {
    void this.refresh();
  }

  async refresh(): Promise<void> {
    try {
      this.summaries.set(await this.store.list());
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Could not load recordings.');
    }
  }

  async startRecording(): Promise<void> {
    if (this.active()) return;
    this.message.set('');
    const storage = await navigator.storage?.estimate().catch(() => undefined);
    if (
      storage?.quota &&
      storage.usage !== undefined &&
      storage.quota - storage.usage < 5_000_000
    ) {
      this.message.set('Not enough browser storage is available for a new recording.');
      return;
    }
    this.recordingId = crypto.randomUUID();
    this.startedAt = performance.now();
    this.chunkIndex = 0;
    this.pendingFrames = [];
    this.pendingBytes = 0;
    const header = {
      id: this.recordingId,
      schemaVersion: 1 as const,
      rigId: 'avatarforge-human-v1',
      createdAt: new Date().toISOString(),
      samplingIntervalMs: SAMPLE_INTERVAL_MS,
      calibration: { coordinateFrame: 'canonical-y-up', source: 'manual-local-pose-controls' },
    };
    try {
      await this.store.create(header);
      this.active.set(true);
      this.captureFrame(0);
      await this.flushFrames();
      this.timer = window.setInterval(() => this.captureTick(), SAMPLE_INTERVAL_MS);
      await this.refresh();
    } catch (error) {
      this.active.set(false);
      this.message.set(error instanceof Error ? error.message : 'Could not start recording.');
    }
  }

  async stopRecording(): Promise<void> {
    if (!this.active()) return;
    this.active.set(false);
    if (this.timer !== undefined) window.clearInterval(this.timer);
    this.timer = undefined;
    const duration = Math.min(performance.now() - this.startedAt, MAX_RECORDING_DURATION_MS);
    this.captureFrame(
      Math.min(MAX_RECORDING_DURATION_MS, Math.max(duration, this.lastFrameTime() + 1)),
    );
    await this.flushFrames();
    try {
      await this.writeQueue;
      await this.store.complete(this.recordingId);
      await this.loadRecording(this.recordingId);
      await this.refresh();
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Could not finish recording.');
    }
  }

  setPose(axis: 'yaw' | 'pitch' | 'jawOpen', event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    const value = Number(event.target.value);
    if (!Number.isFinite(value)) return;
    if (axis === 'yaw') this.yaw.set(value);
    else if (axis === 'pitch') this.pitch.set(value);
    else this.jawOpen.set(value);
  }

  async loadRecording(id: string): Promise<void> {
    this.pause();
    try {
      const recording = await this.store.load(id);
      this.selected.set(recording);
      this.cursorMs.set(0);
      this.elapsedMs.set(recording.frames.at(-1)!.timeMs);
      this.trimInMs.set(0);
      this.trimOutMs.set(recording.frames.at(-1)!.timeMs);
      this.updatePose(0);
      this.message.set('');
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Could not load recording.');
    }
  }

  async recover(summary: MotionRecordingSummary): Promise<void> {
    try {
      await this.store.complete(summary.id);
      await this.loadRecording(summary.id);
      await this.refresh();
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Could not recover session.');
    }
  }

  seek(event: Event): void {
    if (!(event.target instanceof HTMLInputElement) || !this.selected()) return;
    const value = Number(event.target.value);
    if (!Number.isFinite(value)) return;
    this.cursorMs.set(value);
    this.updatePose(value);
  }

  setRate(event: Event): void {
    if (!(event.target instanceof HTMLSelectElement)) return;
    const value = Number(event.target.value);
    if ([0.5, 1, 1.5, 2].includes(value)) this.playbackRate.set(value);
  }

  setTrim(edge: 'in' | 'out', event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    const value = Number(event.target.value);
    if (!Number.isFinite(value)) return;
    if (edge === 'in') this.trimInMs.set(Math.min(value, this.trimOutMs()));
    else this.trimOutMs.set(Math.max(value, this.trimInMs()));
  }

  toggleLoop(event: Event): void {
    if (event.target instanceof HTMLInputElement) this.looping.set(event.target.checked);
  }

  play(): void {
    const recording = this.selected();
    if (!recording || this.playing()) return;
    if (this.cursorMs() >= recording.frames.at(-1)!.timeMs) this.cursorMs.set(0);
    this.playing.set(true);
    this.playOffset = this.cursorMs();
    this.playStartedAt = performance.now();
    this.playTimer = window.setInterval(() => {
      const duration = recording.frames.at(-1)!.timeMs;
      let next = this.playOffset + (performance.now() - this.playStartedAt) * this.playbackRate();
      if (next >= duration) {
        if (this.looping()) {
          next %= Math.max(duration, 1);
          this.playOffset = 0;
          this.playStartedAt = performance.now();
        } else {
          this.cursorMs.set(duration);
          this.updatePose(duration);
          this.pause();
          return;
        }
      }
      this.cursorMs.set(next);
      this.updatePose(next);
    }, 33);
  }

  pause(): void {
    this.playing.set(false);
    if (this.playTimer !== undefined) window.clearInterval(this.playTimer);
    this.playTimer = undefined;
  }

  async trimCopy(): Promise<void> {
    const recording = this.selected();
    if (!recording) return;
    try {
      const copy = trimMotionRecording(recording, this.trimInMs(), this.trimOutMs());
      const copyId = await this.store.import(copy);
      await this.refresh();
      await this.loadRecording(copyId);
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Could not trim recording.');
    }
  }

  async deleteSelected(): Promise<void> {
    const recording = this.selected();
    if (!recording) return;
    this.pause();
    try {
      await this.store.remove(recording.id);
      this.selected.set(undefined);
      await this.refresh();
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Could not delete recording.');
    }
  }

  exportJson(): void {
    const recording = this.selected();
    if (!recording) return;
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(recording, null, 2)], { type: 'application/json' }),
    );
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${recording.id}.avatarforge-motion.json`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  async importJson(event: Event): Promise<void> {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const file = input.files?.[0];
    input.value = '';
    if (!file || file.size > MAX_RECORDING_BYTES) {
      this.message.set('Recording file is missing or exceeds 50 MB.');
      return;
    }
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const recording = parseMotionRecording(parsed);
      const importedId = await this.store.import(recording);
      await this.refresh();
      await this.loadRecording(importedId);
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Invalid recording file.');
    }
  }

  ngOnDestroy(): void {
    if (this.timer !== undefined) window.clearInterval(this.timer);
    this.pause();
    if (this.active()) void this.flushFrames().catch(() => undefined);
  }

  private captureTick(): void {
    const time = Math.min(performance.now() - this.startedAt, MAX_RECORDING_DURATION_MS);
    if (time >= MAX_RECORDING_DURATION_MS) {
      void this.stopRecording();
      return;
    }
    this.captureFrame(Math.max(time, this.lastFrameTime() + 1));
    this.elapsedMs.set(time);
    if (this.pendingFrames.length >= CHUNK_FRAME_COUNT)
      void this.flushFrames().catch(() => undefined);
    if (this.pendingBytes >= MAX_RECORDING_BYTES) {
      this.message.set('Recording reached the 50 MB limit.');
      void this.stopRecording();
    }
  }

  private captureFrame(timeMs: number): void {
    const yaw = (this.yaw() * Math.PI) / 180,
      pitch = (this.pitch() * Math.PI) / 180;
    const halfYaw = yaw / 2,
      halfPitch = pitch / 2;
    const quaternion = {
      x: Math.cos(halfYaw) * Math.sin(halfPitch),
      y: Math.sin(halfYaw) * Math.cos(halfPitch),
      z: -Math.sin(halfYaw) * Math.sin(halfPitch),
      w: Math.cos(halfYaw) * Math.cos(halfPitch),
    };
    const frame: MotionPoseFrame = {
      timeMs,
      bones: { head: quaternion },
      expressions: { jawOpen: this.jawOpen() },
      events: [],
    };
    this.pendingFrames.push(frame);
    this.pendingBytes += new TextEncoder().encode(JSON.stringify(frame)).byteLength;
  }

  private flushFrames(): Promise<void> {
    if (!this.pendingFrames.length || !this.recordingId) return this.writeQueue;
    const frames = this.pendingFrames;
    this.pendingFrames = [];
    const index = this.chunkIndex++;
    this.writeQueue = this.writeQueue.then(() =>
      this.store.appendChunk(this.recordingId, index, frames),
    );
    this.writeQueue = this.writeQueue.catch((error: unknown) => {
      this.message.set(error instanceof Error ? error.message : 'Storage quota or write error.');
      return Promise.reject(error);
    });
    return this.writeQueue;
  }

  private lastFrameTime(): number {
    return this.pendingFrames.at(-1)?.timeMs ?? this.elapsedMs();
  }

  private updatePose(timeMs: number): void {
    const recording = this.selected();
    if (!recording) return;
    const pose = sampleMotionRecording(recording, timeMs);
    this.currentPose.set(JSON.stringify(pose, null, 2));
  }
}

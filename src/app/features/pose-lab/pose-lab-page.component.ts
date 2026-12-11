import { Component, afterNextRender, computed, signal, viewChild } from '@angular/core';
import type { ElementRef, OnDestroy } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { CameraCaptureService } from '../../core/camera/camera-capture.service';
import type { CameraFrameSample, CameraState } from '../../core/camera/camera.model';
import { retargetUpperBody, validatePoseFrame } from '../../engines/avatar/body-pose';
import type { PoseFrame } from '../../engines/avatar/body-pose.model';

type Status = 'idle' | 'loading' | 'ready' | 'error';
@Component({
  selector: 'af-pose-lab-page',
  imports: [DecimalPipe, TranslocoPipe],
  templateUrl: './pose-lab-page.component.html',
  styleUrl: './pose-lab-page.component.scss',
})
export class PoseLabPageComponent implements OnDestroy {
  private readonly videoRef = viewChild.required<ElementRef<HTMLVideoElement>>('preview');
  private camera: CameraCaptureService | undefined;
  private worker: Worker | undefined;
  private readyResolve: (() => void) | undefined;
  private readyReject: ((reason: Error) => void) | undefined;
  private inFlight = false;
  private requestId = 0;
  readonly cameraState = signal<CameraState>('idle');
  readonly status = signal<Status>('idle');
  readonly pose = signal<PoseFrame | undefined>(undefined);
  readonly mode = signal<'upper-body' | 'full-body'>('upper-body');
  readonly message = signal('');
  readonly limbs = computed(() => {
    const frame = this.pose();
    return frame ? retargetUpperBody(frame) : [];
  });
  readonly overlayPoints = computed(() => {
    const frame = this.pose();
    if (!frame) return [];
    const ids = [11, 12, 13, 14, 15, 16];
    return ids.flatMap((id) => {
      const landmark = frame.landmarks[id];
      if (!landmark || landmark.visibility < 0.45) return [];
      return [{ id, x: landmark.x * 100, y: landmark.y * 100 }];
    });
  });
  readonly overlayLines = computed(() => {
    const points = this.overlayPoints();
    const links = [
      [11, 12],
      [11, 13],
      [13, 15],
      [12, 14],
      [14, 16],
    ] as const;
    return links.flatMap(([from, to]) => {
      const a = points.find((point) => point.id === from);
      const b = points.find((point) => point.id === to);
      return a && b ? [{ a, b }] : [];
    });
  });

  constructor() {
    afterNextRender(() => {
      this.camera = new CameraCaptureService(
        (state) => this.cameraState.set(state),
        (frame) => this.onFrame(frame),
      );
    });
  }

  async start(): Promise<void> {
    this.status.set('loading');
    this.message.set('');
    try {
      await this.initializeWorker();
      await this.camera?.start(this.videoRef().nativeElement, {
        width: 640,
        height: 480,
        frameRate: 30,
      });
      this.status.set('ready');
    } catch {
      this.status.set('error');
      this.message.set(
        this.cameraState() === 'denied' ? 'poseLab.denied' : 'poseLab.trackingError',
      );
      this.stopWorker();
    }
  }

  stop(): void {
    this.camera?.stop();
    this.stopWorker();
    this.inFlight = false;
    this.pose.set(undefined);
    this.status.set('idle');
  }

  setMode(mode: 'upper-body' | 'full-body'): void {
    this.mode.set(mode);
  }

  ngOnDestroy(): void {
    this.camera?.dispose();
    this.stopWorker();
  }

  private initializeWorker(): Promise<void> {
    this.stopWorker();
    const worker = new Worker(new URL('./pose-landmarker.worker', import.meta.url), {
      type: 'module',
    });
    this.worker = worker;
    const ready = new Promise<void>((resolve, reject) => {
      this.readyResolve = resolve;
      this.readyReject = reject;
    });
    worker.onmessage = (event: MessageEvent<unknown>) => this.onMessage(event.data);
    worker.onerror = () => this.fail();
    worker.postMessage({ type: 'initialize', baseUri: document.baseURI });
    return ready;
  }

  private onFrame(frame: CameraFrameSample): void {
    if (!this.worker || this.inFlight || this.status() !== 'ready') return;
    this.inFlight = true;
    void createImageBitmap(this.videoRef().nativeElement)
      .then((bitmap) => {
        if (!this.worker || this.status() !== 'ready') {
          bitmap.close();
          this.inFlight = false;
          return;
        }
        this.requestId += 1;
        this.worker.postMessage(
          {
            type: 'frame',
            requestId: this.requestId,
            timestamp: frame.timestamp,
            width: frame.width,
            height: frame.height,
            bitmap,
          },
          [bitmap],
        );
      })
      .catch(() => {
        this.inFlight = false;
        this.message.set('poseLab.frameError');
      });
  }

  private onMessage(value: unknown): void {
    if (!value || typeof value !== 'object') {
      this.fail();
      return;
    }
    const message = value as Record<string, unknown>;
    if (message['type'] === 'ready') {
      this.readyResolve?.();
      this.readyResolve = undefined;
      return;
    }
    if (message['type'] === 'error') {
      this.fail();
      return;
    }
    const values = [
      message['requestId'],
      message['timestamp'],
      message['width'],
      message['height'],
      message['inferenceMs'],
    ];
    if (
      message['type'] !== 'result' ||
      !values.every((value) => typeof value === 'number' && Number.isFinite(value)) ||
      !Array.isArray(message['landmarks'])
    ) {
      this.fail();
      return;
    }
    if (message['requestId'] !== this.requestId) return;
    const landmarks = message['landmarks'].map((point: unknown) => {
      if (!point || typeof point !== 'object') return undefined;
      const candidate = point as Record<string, unknown>;
      if (
        ![
          candidate['x'],
          candidate['y'],
          candidate['z'],
          candidate['visibility'],
          candidate['presence'],
        ].every((value) => typeof value === 'number' && Number.isFinite(value))
      )
        return undefined;
      return {
        x: candidate['x'] as number,
        y: candidate['y'] as number,
        z: candidate['z'] as number,
        visibility: candidate['visibility'] as number,
        presence: candidate['presence'] as number,
      };
    });
    if (landmarks.some((point) => point === undefined)) {
      this.fail();
      return;
    }
    this.inFlight = false;
    const frame: PoseFrame = {
      timestamp: message['timestamp'] as number,
      inferenceMs: message['inferenceMs'] as number,
      width: message['width'] as number,
      height: message['height'] as number,
      landmarks: landmarks.filter(
        (point): point is NonNullable<typeof point> => point !== undefined,
      ),
    };
    if (validatePoseFrame(frame).length) {
      this.pose.set(undefined);
      return;
    }
    this.pose.set(frame);
  }

  private fail(): void {
    this.readyReject?.(new Error('Pose worker failed.'));
    this.readyReject = undefined;
    this.camera?.stop();
    this.stopWorker();
    this.status.set('error');
    this.message.set('poseLab.trackingError');
  }
  private stopWorker(): void {
    this.worker?.terminate();
    this.worker = undefined;
    this.readyResolve = undefined;
    this.readyReject?.(new Error('Pose tracking stopped.'));
    this.readyReject = undefined;
  }
}

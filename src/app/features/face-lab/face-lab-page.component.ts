import { Component, afterNextRender, signal, viewChild } from '@angular/core';
import type { ElementRef, OnDestroy } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { CameraCaptureService } from '../../core/camera/camera-capture.service';
import type { CameraFrameSample, CameraState } from '../../core/camera/camera.model';
import { FaceRetargetingSession } from '../../engines/avatar/face-retargeting';
import { DEFAULT_FACE_RETARGETING_SENSITIVITY } from '../../engines/avatar/face-retargeting.model';
import type {
  FaceRetargetingSensitivity,
  FaceTrackingSample,
  FaceWorkerResponse,
} from '../../engines/avatar/face-retargeting.model';
import type { QuaternionValue } from '../../engines/avatar/avatar.model';
import { SceneHost } from '../../engines/rendering/scene-host';
import type { RendererStatus } from '../../engines/rendering/rendering.model';
import { clampLookAt, composeExpressions } from '../../engines/avatar/facial-expressions';
import type {
  FacialChannel,
  FacialWeights,
  LookAtAngles,
} from '../../engines/avatar/facial-expression.model';

@Component({
  selector: 'af-face-lab-page',
  imports: [DecimalPipe, TranslocoPipe],
  templateUrl: './face-lab-page.component.html',
  styleUrl: './face-lab-page.component.scss',
})
export class FaceLabPageComponent implements OnDestroy {
  private readonly videoRef = viewChild.required<ElementRef<HTMLVideoElement>>('cameraPreview');
  private readonly avatarCanvas = viewChild.required<ElementRef<HTMLCanvasElement>>('avatarCanvas');
  private camera: CameraCaptureService | undefined;
  private worker: Worker | undefined;
  private sceneHost: SceneHost | undefined;
  private readonly retargeting = new FaceRetargetingSession();
  private resolveWorkerReady: (() => void) | undefined;
  private rejectWorkerReady: ((error: Error) => void) | undefined;
  private inFlight = false;
  private requestId = 0;
  private latestSample: FaceTrackingSample | undefined;
  readonly channels: readonly FacialChannel[] = [
    'blinkLeft',
    'blinkRight',
    'smile',
    'frown',
    'surprised',
    'browUp',
    'browDown',
    'jawOpen',
    'mouthPucker',
    'visemeAa',
    'visemeIh',
    'visemeOu',
    'visemeEe',
    'visemeOh',
  ];
  readonly weights = signal<FacialWeights>({});
  readonly lookAt = signal<LookAtAngles>({ yawRadians: 0, pitchRadians: 0 });
  readonly presets = ['neutral', 'happy', 'surprised'] as const;
  readonly cameraState = signal<CameraState>('idle');
  readonly inferenceState = signal<'idle' | 'loading' | 'ready' | 'error'>('idle');
  readonly poseState = signal<'tracking' | 'lost' | 'reacquiring'>('lost');
  readonly faceCount = signal(0);
  readonly inferenceMs = signal(0);
  readonly calibrated = signal(false);
  readonly message = signal('');
  readonly avatarStatus = signal<RendererStatus | 'initializing'>('initializing');
  readonly sensitivity = signal<FaceRetargetingSensitivity>(DEFAULT_FACE_RETARGETING_SENSITIVITY);
  readonly headRotation = signal<QuaternionValue>({ x: 0, y: 0, z: 0, w: 1 });

  constructor() {
    afterNextRender(() => {
      this.sceneHost = new SceneHost(
        this.avatarCanvas().nativeElement,
        () => {},
        (status) => this.avatarStatus.set(status),
        () => {},
      );
      this.applyAvatarPose();
      this.camera = new CameraCaptureService(
        (state) => this.cameraState.set(state),
        (frame) => this.onVideoFrame(frame),
      );
    });
  }

  update(channel: FacialChannel, event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    const value = Number(event.target.value);
    if (!Number.isFinite(value)) return;
    this.weights.set(
      composeExpressions([{ priority: 1, weights: { ...this.weights(), [channel]: value } }]),
    );
    this.applyAvatarPose();
  }

  updateLook(axis: 'yaw' | 'pitch', event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    const value = (Number(event.target.value) * Math.PI) / 180;
    this.lookAt.set(
      clampLookAt(
        axis === 'yaw' ? value : this.lookAt().yawRadians,
        axis === 'pitch' ? value : this.lookAt().pitchRadians,
      ),
    );
    this.applyAvatarPose();
  }

  setPreset(preset: (typeof this.presets)[number]): void {
    const presets: Record<(typeof this.presets)[number], FacialWeights> = {
      neutral: {},
      happy: { smile: 0.75, browUp: 0.15 },
      surprised: { surprised: 0.8, browUp: 0.85, jawOpen: 0.65 },
    };
    this.weights.set(composeExpressions([{ priority: 1, weights: presets[preset] }]));
    this.applyAvatarPose();
  }

  async startTracking(): Promise<void> {
    this.message.set('');
    this.inferenceState.set('loading');
    try {
      await this.initializeWorker();
      await this.camera?.start(this.videoRef().nativeElement, {
        width: 640,
        height: 480,
        frameRate: 30,
      });
      this.inferenceState.set('ready');
      this.sceneHost?.setCapturePriority(true, true);
    } catch {
      this.inferenceState.set('error');
      this.message.set(
        this.cameraState() === 'denied' ? 'faceLab.denied' : 'faceLab.trackingError',
      );
      this.stopWorker();
    }
  }

  stopTracking(): void {
    this.camera?.stop();
    this.sceneHost?.setCapturePriority(false, false);
    this.stopWorker();
    this.retargeting.reset();
    this.latestSample = undefined;
    this.faceCount.set(0);
    this.inferenceMs.set(0);
    this.poseState.set('lost');
    this.inferenceState.set('idle');
    this.weights.set({});
    this.lookAt.set({ yawRadians: 0, pitchRadians: 0 });
    this.headRotation.set({ x: 0, y: 0, z: 0, w: 1 });
    this.calibrated.set(false);
    this.applyAvatarPose();
  }

  calibrateNeutral(): void {
    if (this.latestSample && this.retargeting.calibrateNeutral(this.latestSample))
      this.calibrated.set(true);
  }

  setSensitivity(key: keyof FaceRetargetingSensitivity, event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    const value = Number(event.target.value);
    if (!Number.isFinite(value)) return;
    const next = { ...this.sensitivity(), [key]: value };
    this.retargeting.setSensitivity(next);
    this.sensitivity.set(next);
  }

  ngOnDestroy(): void {
    this.camera?.dispose();
    this.stopWorker();
    this.sceneHost?.dispose();
  }

  value(channel: FacialChannel): number {
    return Math.round((this.weights()[channel] ?? 0) * 100);
  }

  get yawDegrees(): number {
    return (this.lookAt().yawRadians * 180) / Math.PI;
  }
  get pitchDegrees(): number {
    return (this.lookAt().pitchRadians * 180) / Math.PI;
  }

  private applyAvatarPose(): void {
    this.sceneHost?.setFacialPose(this.weights(), this.lookAt(), this.headRotation());
  }

  private async initializeWorker(): Promise<void> {
    this.stopWorker();
    const worker = new Worker(new URL('./face-landmarker.worker', import.meta.url), {
      type: 'module',
    });
    this.worker = worker;
    const ready = new Promise<void>((resolve, reject) => {
      this.resolveWorkerReady = resolve;
      this.rejectWorkerReady = reject;
    });
    worker.onmessage = (event: MessageEvent<unknown>) => this.onWorkerMessage(event.data);
    worker.onerror = (event) => this.failWorker(new Error(event.message || 'Face worker failed.'));
    worker.postMessage({ type: 'initialize', baseUri: document.baseURI });
    await ready;
  }

  private onVideoFrame(frame: CameraFrameSample): void {
    const worker = this.worker;
    if (!worker || this.inFlight || this.inferenceState() !== 'ready') return;
    this.inFlight = true;
    void createImageBitmap(this.videoRef().nativeElement)
      .then((bitmap) => {
        if (this.worker !== worker || this.inferenceState() !== 'ready') {
          bitmap.close();
          this.inFlight = false;
          return;
        }
        const id = ++this.requestId;
        worker.postMessage({ type: 'frame', requestId: id, timestamp: frame.timestamp, bitmap }, [
          bitmap,
        ]);
      })
      .catch(() => {
        this.inFlight = false;
        this.message.set('faceLab.frameError');
      });
  }

  private onWorkerMessage(value: unknown): void {
    const response = parseFaceWorkerResponse(value);
    if (!response) {
      this.failWorker(new Error('Face worker returned malformed data.'));
      return;
    }
    if (response.type === 'ready') {
      this.resolveWorkerReady?.();
      this.resolveWorkerReady = undefined;
      return;
    }
    if (response.type === 'error') {
      this.failWorker(new Error(response.message));
      return;
    }
    if (response.requestId !== this.requestId) return;
    this.inFlight = false;
    this.faceCount.set(response.faceCount);
    this.inferenceMs.set(response.inferenceMs);
    const sample: FaceTrackingSample | undefined =
      response.faceCount > 0
        ? {
            timestamp: response.timestamp,
            inferenceMs: response.inferenceMs,
            blendshapes: response.blendshapes,
            ...(response.transformationMatrix
              ? { transformationMatrix: response.transformationMatrix }
              : {}),
          }
        : undefined;
    this.latestSample = sample;
    const pose = this.retargeting.update(sample, response.timestamp);
    if (!pose) return;
    this.poseState.set(pose.state);
    this.weights.set(pose.weights);
    this.lookAt.set(pose.lookAt);
    this.headRotation.set(pose.headRotation);
    this.applyAvatarPose();
  }

  private failWorker(_error: Error): void {
    this.rejectWorkerReady?.(_error);
    this.resolveWorkerReady = undefined;
    this.rejectWorkerReady = undefined;
    this.message.set('faceLab.trackingError');
    this.camera?.stop();
    this.stopWorker();
    this.inferenceState.set('error');
  }

  private stopWorker(): void {
    this.inFlight = false;
    this.worker?.terminate();
    this.worker = undefined;
    this.resolveWorkerReady = undefined;
    this.rejectWorkerReady?.(new Error('Face tracking stopped.'));
    this.rejectWorkerReady = undefined;
  }
}

function parseFaceWorkerResponse(value: unknown): FaceWorkerResponse | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const record = value as Record<string, unknown>;
  if (record['type'] === 'ready') return { type: 'ready' };
  if (record['type'] === 'error' && typeof record['message'] === 'string')
    return { type: 'error', message: record['message'] };
  const requestId = record['requestId'];
  const timestamp = record['timestamp'];
  const inferenceMs = record['inferenceMs'];
  const faceCount = record['faceCount'];
  const rawCategories = record['blendshapes'];
  if (
    record['type'] !== 'result' ||
    ![requestId, timestamp, inferenceMs, faceCount].every(
      (item) => typeof item === 'number' && Number.isFinite(item),
    ) ||
    !Array.isArray(rawCategories)
  )
    return undefined;
  if (
    !Number.isInteger(requestId) ||
    (requestId as number) < 1 ||
    (faceCount !== 0 && faceCount !== 1) ||
    (timestamp as number) < 0 ||
    (inferenceMs as number) < 0
  )
    return undefined;
  const blendshapes = rawCategories.map((item: unknown) => {
    if (!item || typeof item !== 'object') return undefined;
    const category = item as Record<string, unknown>;
    if (
      typeof category['categoryName'] !== 'string' ||
      typeof category['score'] !== 'number' ||
      !Number.isFinite(category['score'])
    )
      return undefined;
    return { categoryName: category['categoryName'], score: category['score'] };
  });
  if (
    blendshapes.some(
      (category: FaceTrackingSample['blendshapes'][number] | undefined) => category === undefined,
    )
  )
    return undefined;
  const rawMatrix = record['transformationMatrix'];
  if (
    rawMatrix !== undefined &&
    (!Array.isArray(rawMatrix) ||
      !rawMatrix.every((number: unknown) => typeof number === 'number' && Number.isFinite(number)))
  )
    return undefined;
  return {
    type: 'result',
    requestId: requestId as number,
    timestamp: timestamp as number,
    inferenceMs: inferenceMs as number,
    faceCount: faceCount as number,
    blendshapes: blendshapes.filter(
      (category): category is FaceTrackingSample['blendshapes'][number] => category !== undefined,
    ),
    ...(Array.isArray(rawMatrix) ? { transformationMatrix: rawMatrix as number[] } : {}),
  };
}

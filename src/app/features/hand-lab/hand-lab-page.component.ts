import { Component, afterNextRender, computed, signal, viewChild } from '@angular/core';
import type { ElementRef, OnDestroy } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { HandPosePreviewComponent } from './hand-pose-preview.component';
import { CameraCaptureService } from '../../core/camera/camera-capture.service';
import type { CameraFrameSample, CameraState } from '../../core/camera/camera.model';
import {
  createHandPose,
  HAND_POSE_PRESETS,
  setFingerCurl,
} from '../../engines/avatar/hand-rigging';
import type {
  FingerId,
  HandJointPose,
  HandPosePreset,
  HandSide,
} from '../../engines/avatar/hand-rigging.model';
import { HandRetargetingSession } from '../../engines/avatar/hand-retargeting';
import { DEFAULT_RETARGETING_SENSITIVITY } from '../../engines/avatar/hand-retargeting.model';
import type {
  RetargetedHandPose,
  RetargetingSensitivity,
} from '../../engines/avatar/hand-retargeting.model';
import {
  HAND_CONNECTIONS,
  TemporalHandAssociator,
  handednessLabel,
  validateHandFrame,
} from '../../engines/tracking/hand-tracking';
import type {
  HandDetection,
  HandTrackingFrame,
  HandTrackingThresholds,
  HandWorkerResponse,
} from '../../engines/tracking/hand-tracking.model';

type InferenceState = 'idle' | 'loading' | 'ready' | 'error';

function parseDetection(value: unknown): HandDetection | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const record = value as Record<string, unknown>;
  const landmarksValue = record['landmarks'];
  const worldValue = record['worldLandmarks'];
  const handedness =
    typeof record['handedness'] === 'string' ? handednessLabel(record['handedness']) : undefined;
  if (
    !handedness ||
    typeof record['handednessScore'] !== 'number' ||
    !Array.isArray(landmarksValue) ||
    !Array.isArray(worldValue)
  )
    return undefined;
  const point = (candidate: unknown): { x: number; y: number; z: number } | undefined => {
    if (!candidate || typeof candidate !== 'object') return undefined;
    const coordinates = candidate as Record<string, unknown>;
    if (
      typeof coordinates['x'] !== 'number' ||
      typeof coordinates['y'] !== 'number' ||
      typeof coordinates['z'] !== 'number'
    )
      return undefined;
    return { x: coordinates['x'], y: coordinates['y'], z: coordinates['z'] };
  };
  const landmarks = (landmarksValue as unknown[]).map(point);
  const worldLandmarks = (worldValue as unknown[]).map(point);
  if (
    landmarks.some((item) => item === undefined) ||
    worldLandmarks.some((item) => item === undefined)
  )
    return undefined;
  return {
    handedness,
    handednessScore: record['handednessScore'],
    landmarks: landmarks.filter((item): item is NonNullable<typeof item> => item !== undefined),
    worldLandmarks: worldLandmarks.filter(
      (item): item is NonNullable<typeof item> => item !== undefined,
    ),
  };
}

function parseWorkerResponse(value: unknown): HandWorkerResponse | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const record = value as Record<string, unknown>;
  if (record['type'] === 'ready') return { type: 'ready' };
  if (record['type'] === 'error' && typeof record['message'] === 'string')
    return { type: 'error', message: record['message'] };
  const values = [
    record['requestId'],
    record['timestamp'],
    record['width'],
    record['height'],
    record['inferenceMs'],
  ];
  if (
    record['type'] !== 'result' ||
    !values.every((item) => typeof item === 'number') ||
    !Array.isArray(record['hands'])
  )
    return undefined;
  const hands = (record['hands'] as unknown[]).map(parseDetection);
  if (hands.some((hand) => hand === undefined)) return undefined;
  return {
    type: 'result',
    requestId: record['requestId'] as number,
    timestamp: record['timestamp'] as number,
    width: record['width'] as number,
    height: record['height'] as number,
    inferenceMs: record['inferenceMs'] as number,
    hands: hands.filter((hand): hand is HandDetection => hand !== undefined),
  };
}

@Component({
  selector: 'af-hand-lab-page',
  imports: [DecimalPipe, TranslocoPipe, HandPosePreviewComponent],
  templateUrl: './hand-lab-page.component.html',
  styleUrl: './hand-lab-page.component.scss',
})
export class HandLabPageComponent implements OnDestroy {
  private readonly videoRef = viewChild.required<ElementRef<HTMLVideoElement>>('preview');
  private camera: CameraCaptureService | undefined;
  private worker: Worker | undefined;
  private resolveWorkerReady: (() => void) | undefined;
  private rejectWorkerReady: ((error: Error) => void) | undefined;
  private readonly associator = new TemporalHandAssociator();
  private readonly retargeting = new HandRetargetingSession();
  private inFlight = false;
  private requestId = 0;
  readonly fingers: readonly FingerId[] = ['thumb', 'index', 'middle', 'ring', 'little'];
  readonly presets = HAND_POSE_PRESETS;
  readonly pose = signal<readonly HandJointPose[]>(createHandPose('right', 'neutral'));
  readonly side = signal<HandSide>('right');
  readonly activePreset = signal<HandPosePreset>('neutral');
  readonly curlValues = computed(() => {
    const values: Record<FingerId, number> = { thumb: 0, index: 0, middle: 0, ring: 0, little: 0 };
    for (const joint of this.pose())
      if (joint.joint === 1) values[joint.finger] = joint.curlRadians;
    return values;
  });
  readonly cameraState = signal<CameraState>('idle');
  readonly inferenceState = signal<InferenceState>('idle');
  readonly trackingFrame = signal<HandTrackingFrame | undefined>(undefined);
  readonly retargetedPoses = signal<readonly RetargetedHandPose[]>([]);
  readonly manualPreviewPose = computed<RetargetedHandPose>(() => ({
    side: this.side(),
    trackId: 0,
    timestamp: 0,
    state: 'tracking',
    wristRotation: { x: 0, y: 0, z: 0, w: 1 },
    boneRotations: {},
    joints: this.pose(),
  }));
  readonly calibratedSides = signal<readonly HandSide[]>([]);
  readonly retargetingSensitivity = signal<RetargetingSensitivity>(DEFAULT_RETARGETING_SENSITIVITY);
  readonly mirrorPreview = signal(true);
  readonly message = signal('');
  readonly thresholds = signal<HandTrackingThresholds>({
    detection: 0.5,
    presence: 0.5,
    tracking: 0.5,
  });
  readonly connections = HAND_CONNECTIONS;
  readonly objectKeys = Object.keys;

  constructor() {
    afterNextRender(() => {
      this.camera = new CameraCaptureService(
        (state) => this.cameraState.set(state),
        (frame) => this.onVideoFrame(frame),
      );
    });
  }

  selectSide(side: HandSide): void {
    this.side.set(side);
    this.pose.set(createHandPose(side, this.activePreset()));
  }
  selectPreset(preset: HandPosePreset): void {
    this.activePreset.set(preset);
    this.pose.set(createHandPose(this.side(), preset));
  }
  updateFinger(finger: FingerId, event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    this.pose.set(setFingerCurl(this.pose(), finger, (Number(event.target.value) * Math.PI) / 180));
    this.activePreset.set('neutral');
  }
  calibrateNeutral(): void {
    const frame = this.trackingFrame();
    const handedness = this.side() === 'left' ? 'Left' : 'Right';
    const hand = frame?.hands.find((candidate) => candidate.handedness === handedness);
    if (!frame || !hand || !this.retargeting.calibrateNeutral(hand)) return;
    this.calibratedSides.update((sides) =>
      sides.includes(this.side()) ? sides : [...sides, this.side()],
    );
    this.retargetedPoses.set(this.retargeting.update(frame));
  }

  setRetargetingSensitivity(key: keyof RetargetingSensitivity, event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    const value = Number(event.target.value);
    if (!Number.isFinite(value)) return;
    const sensitivity = { ...this.retargetingSensitivity(), [key]: value };
    this.retargeting.setSensitivity(sensitivity);
    this.retargetingSensitivity.set(sensitivity);
  }
  degrees(finger: FingerId): number {
    return Math.round((this.curlValues()[finger] * 180) / Math.PI);
  }
  retargetedCurl(pose: RetargetedHandPose, finger: FingerId): number {
    const joints = pose.joints.filter((joint) => joint.finger === finger);
    return joints.length
      ? Math.round(
          ((joints.reduce((sum, joint) => sum + joint.curlRadians, 0) / joints.length) * 180) /
            Math.PI,
        )
      : 0;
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
    } catch {
      this.inferenceState.set('error');
      this.message.set(
        this.cameraState() === 'denied' ? 'handLab.denied' : 'handLab.inferenceError',
      );
      this.stopWorker();
    }
  }

  stopTracking(): void {
    this.camera?.stop();
    this.stopWorker();
    this.associator.reset();
    this.trackingFrame.set(undefined);
    this.retargeting.reset();
    this.retargetedPoses.set([]);
    this.inferenceState.set('idle');
    this.message.set('');
  }

  setThreshold(key: keyof HandTrackingThresholds, event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    const value = Number(event.target.value);
    if (Number.isFinite(value) && value >= 0.1 && value <= 0.9)
      this.thresholds.update((previous) => ({ ...previous, [key]: value }));
  }

  pointX(point: { readonly x: number }, frame: HandTrackingFrame): number {
    return (this.mirrorPreview() ? 1 - point.x : point.x) * frame.width;
  }
  pointY(point: { readonly y: number }, frame: HandTrackingFrame): number {
    return point.y * frame.height;
  }
  mirrorTransform(frame: HandTrackingFrame): string | null {
    return this.mirrorPreview() ? `translate(${frame.width} 0) scale(-1 1)` : null;
  }
  toggleMirror(): void {
    this.mirrorPreview.update((mirror) => !mirror);
  }

  ngOnDestroy(): void {
    this.camera?.dispose();
    this.stopWorker();
  }

  private async initializeWorker(): Promise<void> {
    this.stopWorker();
    const worker = new Worker(new URL('./hand-landmarker.worker', import.meta.url), {
      type: 'module',
    });
    this.worker = worker;
    const ready = new Promise<void>((resolve, reject) => {
      this.resolveWorkerReady = resolve;
      this.rejectWorkerReady = reject;
    });
    worker.onmessage = (event: MessageEvent<unknown>) => this.onWorkerMessage(event.data);
    worker.onerror = (event) =>
      this.failWorker(new Error(event.message || 'Worker failed to initialize.'));
    worker.postMessage({
      type: 'initialize',
      baseUri: document.baseURI,
      thresholds: this.thresholds(),
    });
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
        worker.postMessage(
          {
            type: 'frame',
            requestId: id,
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
        this.message.set('handLab.frameError');
      });
  }

  private onWorkerMessage(value: unknown): void {
    const response = parseWorkerResponse(value);
    if (!response) {
      this.failWorker(new Error('Worker returned malformed data.'));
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
    const hands = this.associator.associate(
      response.hands.filter(
        (hand): hand is HandDetection => hand.handedness === 'Left' || hand.handedness === 'Right',
      ),
    );
    const frame: HandTrackingFrame = {
      timestamp: response.timestamp,
      width: response.width,
      height: response.height,
      inferenceMs: response.inferenceMs,
      hands,
    };
    const issues = validateHandFrame(frame);
    if (issues.length) {
      this.failWorker(new Error(issues.join(' ')));
      return;
    }
    this.trackingFrame.set(frame);
    this.retargetedPoses.set(this.retargeting.update(frame));
  }

  private failWorker(error: Error): void {
    this.rejectWorkerReady?.(error);
    this.resolveWorkerReady = undefined;
    this.rejectWorkerReady = undefined;
    this.message.set('handLab.inferenceError');
    this.camera?.stop();
    this.stopWorker();
    this.inferenceState.set('error');
  }

  private stopWorker(): void {
    this.inFlight = false;
    this.worker?.terminate();
    this.worker = undefined;
    this.resolveWorkerReady = undefined;
    this.rejectWorkerReady?.(new Error('Hand tracking stopped.'));
    this.rejectWorkerReady = undefined;
  }
}

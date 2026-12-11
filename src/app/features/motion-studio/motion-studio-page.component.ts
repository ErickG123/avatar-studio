import { Component, afterNextRender, computed, signal, viewChild } from '@angular/core';
import type { ElementRef, OnDestroy } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { CameraCaptureService } from '../../core/camera/camera-capture.service';
import type { CameraFrameSample, CameraState } from '../../core/camera/camera.model';
import type { BoneId, QuaternionValue } from '../../engines/avatar/avatar.model';
import type { BoneInspectionSnapshot } from '../../engines/avatar/avatar-animation-controller';
import { retargetUpperBodyBones } from '../../engines/avatar/body-pose';
import type { PoseFrame } from '../../engines/avatar/body-pose.model';
import { FaceRetargetingSession } from '../../engines/avatar/face-retargeting';
import type { FaceBlendshapeScore } from '../../engines/avatar/face-retargeting.model';
import { HandRetargetingSession } from '../../engines/avatar/hand-retargeting';
import { MotionFusionEngine } from '../../engines/motion/motion-fusion';
import { DEFAULT_MOTION_CAPTURE_CONFIG } from '../../engines/motion/motion-fusion.model';
import type {
  FusedAvatarMotion,
  MotionCaptureConfig,
  MotionRegionStatus,
} from '../../engines/motion/motion-fusion.model';
import { MotionSessionController } from '../../engines/motion/motion-session';
import type {
  MotionMetrics,
  MotionProfile,
  MotionSource,
} from '../../engines/motion/motion-session.model';
import { SceneHost } from '../../engines/rendering/scene-host';
import type { InspectionViewPreset } from '../../engines/rendering/scene-host';
import type { RendererMetrics, RendererStatus } from '../../engines/rendering/rendering.model';
import {
  HAND_CONNECTIONS,
  TemporalHandAssociator,
  handednessLabel,
} from '../../engines/tracking/hand-tracking';
import type { HandDetection } from '../../engines/tracking/hand-tracking.model';

type StudioLayout = 'studio' | 'avatarFocus' | 'cameraFocus' | 'diagnostics' | 'presenter';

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
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('stageCanvas');
  private readonly videoRef = viewChild<ElementRef<HTMLVideoElement>>('preview');

  private host: SceneHost | undefined;
  private camera: CameraCaptureService | undefined;
  private faceWorker: Worker | undefined;
  private handWorker: Worker | undefined;
  private poseWorker: Worker | undefined;
  private faceInFlight = false;
  private handInFlight = false;
  private poseInFlight = false;
  private requestId = 0;

  private readonly session = new MotionSessionController(250);
  private readonly fusion = new MotionFusionEngine();
  private readonly handAssociator = new TemporalHandAssociator();
  private readonly handRetargeting = new HandRetargetingSession();
  private readonly faceRetargeting = new FaceRetargetingSession();

  readonly profiles: readonly MotionProfile[] = ['hands', 'face', 'upper-body', 'complete'];
  readonly layouts: readonly StudioLayout[] = [
    'studio',
    'avatarFocus',
    'cameraFocus',
    'diagnostics',
    'presenter',
  ];
  readonly inspectableBones: readonly BoneId[] = [
    'upperArmRight',
    'lowerArmRight',
    'handRight',
    'indexProximalRight',
    'upperArmLeft',
    'lowerArmLeft',
    'handLeft',
    'spine',
  ];

  readonly profile = signal<MotionProfile>('complete');
  readonly layout = signal<StudioLayout>('studio');
  readonly state = signal(this.session.state);
  readonly cameraActive = signal(false);
  readonly cameraState = signal<CameraState>('idle');
  readonly rendererStatus = signal<RendererStatus | 'initializing'>('initializing');
  readonly renderMetrics = signal<RendererMetrics>({
    fps: 0,
    frameTimeMs: 0,
    drawCalls: 0,
    triangles: 0,
  });
  readonly frameCount = signal(0);
  readonly metrics = signal<MotionMetrics>(this.session.scheduler.metrics());
  readonly activeSources = signal<readonly MotionSource[]>([]);
  readonly replay = signal(false);
  readonly errorMessage = signal('');

  readonly config = signal<MotionCaptureConfig>(DEFAULT_MOTION_CAPTURE_CONFIG);
  readonly regionStatus = signal<MotionRegionStatus>({
    face: 'searching',
    leftHand: 'searching',
    rightHand: 'searching',
    pose: 'searching',
  });
  readonly updatedBonesCount = signal(0);
  readonly showPoseOverlay = signal(true);
  readonly showHandOverlay = signal(true);
  readonly showGrid = signal(true);
  readonly showSkeleton = signal(false);

  readonly poseOverlayPoints = signal<readonly { id: number; x: number; y: number }[]>([]);
  readonly handOverlayLines = signal<
    readonly { side: string; x1: number; y1: number; x2: number; y2: number }[]
  >([]);
  readonly selectedBone = signal<BoneId>('upperArmRight');
  readonly boneSnapshot = signal<BoneInspectionSnapshot | undefined>(undefined);

  readonly guidanceHint = computed(() => {
    if (!this.cameraActive()) return '';
    const st = this.regionStatus();
    if (st.pose === 'partial') return 'motionStudio.guidance.partial';
    if (st.leftHand === 'searching' && st.rightHand === 'searching')
      return 'motionStudio.guidance.showHands';
    return 'motionStudio.guidance.tracking';
  });

  private timer: ReturnType<typeof setInterval> | undefined;
  private replayTick = 0;
  private replayEpoch = 0;

  constructor() {
    afterNextRender(() => {
      this.host = new SceneHost(
        this.canvasRef().nativeElement,
        (metrics) => {
          this.renderMetrics.set(metrics);
          this.session.scheduler.recordRenderFrame(performance.now());
        },
        (status) => this.rendererStatus.set(status),
        () => {},
      );
      this.host.setInspectionView('fullBodyThreeQuarter');
      this.camera = new CameraCaptureService(
        (state) => this.cameraState.set(state),
        (frame) => this.onCameraFrame(frame),
      );
    });
  }

  async startLiveCapture(): Promise<void> {
    this.stop();
    this.errorMessage.set('');
    this.cameraActive.set(true);
    const selected = this.profile();
    this.session.setProfile(selected);
    this.fusion.setConfig({
      ...this.config(),
      enableFace: selected === 'face' || selected === 'complete',
      enableHands: selected === 'hands' || selected === 'upper-body' || selected === 'complete',
      enablePose: selected === 'upper-body' || selected === 'complete',
    });

    try {
      await this.startWorkers(selected);
      // Allow Angular to render <video #preview> before starting camera stream
      await new Promise((resolve) => setTimeout(resolve, 0));
      const video = this.videoRef()?.nativeElement;
      if (!video || !this.camera) throw new Error('Camera preview unavailable.');
      await this.camera.start(video, { width: 640, height: 480, frameRate: 30 });
      const started = await this.session.start(async () => () => {});
      if (started) {
        this.state.set(this.session.state);
        this.activeSources.set(REPLAY_SOURCES[selected]);
      }
    } catch {
      this.errorMessage.set(
        this.cameraState() === 'denied' ? 'motionStudio.denied' : 'motionStudio.captureError',
      );
      this.stop();
    }
  }

  async startReplay(): Promise<void> {
    this.stopTimer();
    const selected = this.profile();
    this.session.setProfile(selected);
    this.session.setCalibrationKey('zeca-v2', selected);
    this.fusion.setConfig({
      ...this.config(),
      enableFace: selected === 'face' || selected === 'complete',
      enableHands: selected === 'hands' || selected === 'upper-body' || selected === 'complete',
      enablePose: selected === 'upper-body' || selected === 'complete',
    });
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
      if (this.replay()) this.timer = setInterval(() => this.advanceReplay(), 33);
    } else {
      this.session.pause();
      this.state.set(this.session.state);
      this.stopTimer();
    }
  }

  stop(): void {
    this.stopTimer();
    this.stopWorkers();
    this.camera?.stop();
    this.cameraActive.set(false);
    this.poseOverlayPoints.set([]);
    this.handOverlayLines.set([]);
    void this.session.stop();
    this.state.set('idle');
    this.replay.set(false);
    this.activeSources.set([]);
    this.frameCount.set(0);
    this.fusion.reset();
    this.metrics.set(this.session.scheduler.metrics());
  }

  calibrateNeutral(): void {
    this.fusion.calibrateNeutralHead();
  }

  resetPose(): void {
    this.fusion.reset();
    this.host?.resetAvatarPose();
    this.updatedBonesCount.set(0);
    this.refreshBoneSnapshot();
  }

  setCameraView(view: InspectionViewPreset): void {
    this.host?.setInspectionView(view);
  }

  setLayout(layout: StudioLayout): void {
    this.layout.set(layout);
  }

  toggleGrid(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    this.showGrid.set(event.target.checked);
    this.host?.setHelpersVisible(event.target.checked, event.target.checked);
  }

  toggleSkeleton(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    this.showSkeleton.set(event.target.checked);
    this.host?.setHeadVisualization({
      wireframe: false,
      normals: false,
      joints: event.target.checked,
    });
  }

  updateConfigNumber(
    key: 'smoothing' | 'armSensitivity' | 'fingerSensitivity' | 'expressionIntensity',
    event: Event,
  ): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    const value = Number(event.target.value);
    if (!Number.isFinite(value)) return;
    const next = { ...this.config(), [key]: value };
    this.config.set(next);
    this.fusion.setConfig(next);
  }

  toggleMirror(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    const next = { ...this.config(), mirrorMode: event.target.checked };
    this.config.set(next);
    this.fusion.setConfig(next);
  }

  onBoneSelect(event: Event): void {
    if (!(event.target instanceof HTMLSelectElement)) return;
    this.selectedBone.set(event.target.value as BoneId);
    this.refreshBoneSnapshot();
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
    this.camera?.dispose();
    this.host?.dispose();
  }

  private async startWorkers(profile: MotionProfile): Promise<void> {
    const tasks: Promise<void>[] = [];
    if (profile === 'face' || profile === 'complete') {
      tasks.push(this.initWorker('face'));
    }
    if (profile === 'hands' || profile === 'upper-body' || profile === 'complete') {
      tasks.push(this.initWorker('hands'));
    }
    if (profile === 'upper-body' || profile === 'complete') {
      tasks.push(this.initWorker('pose'));
    }
    await Promise.all(tasks);
  }

  private initWorker(kind: 'face' | 'hands' | 'pose'): Promise<void> {
    const url =
      kind === 'face'
        ? new URL('../face-lab/face-landmarker.worker', import.meta.url)
        : kind === 'hands'
          ? new URL('../hand-lab/hand-landmarker.worker', import.meta.url)
          : new URL('../pose-lab/pose-landmarker.worker', import.meta.url);
    const worker = new Worker(url, { type: 'module' });
    if (kind === 'face') this.faceWorker = worker;
    else if (kind === 'hands') this.handWorker = worker;
    else this.poseWorker = worker;

    return new Promise<void>((resolve, reject) => {
      worker.onmessage = (event: MessageEvent<unknown>) => {
        const msg = event.data as Record<string, unknown> | undefined;
        if (!msg) return;
        if (msg['type'] === 'ready') {
          resolve();
          return;
        }
        if (msg['type'] === 'error') {
          reject(new Error(String(msg['message'] ?? `${kind} worker failed`)));
          return;
        }
        if (msg['type'] === 'result') {
          this.handleWorkerResult(kind, msg);
        }
      };
      worker.onerror = () => reject(new Error(`${kind} worker error`));
      worker.postMessage({
        type: 'initialize',
        baseUri: document.baseURI,
        ...(kind === 'hands'
          ? { thresholds: { detection: 0.5, presence: 0.5, tracking: 0.5 } }
          : {}),
      });
    });
  }

  private onCameraFrame(sample: CameraFrameSample): void {
    const video = this.videoRef()?.nativeElement;
    if (!video || this.session.state !== 'running') return;
    const dispatch = (
      worker: Worker | undefined,
      inFlight: boolean,
      markBusy: (busy: boolean) => void,
    ): void => {
      if (!worker || inFlight) return;
      markBusy(true);
      void createImageBitmap(video)
        .then((bitmap) => {
          this.requestId += 1;
          worker.postMessage(
            {
              type: 'frame',
              requestId: this.requestId,
              timestamp: sample.timestamp,
              width: sample.width,
              height: sample.height,
              bitmap,
            },
            [bitmap],
          );
        })
        .catch(() => markBusy(false));
    };
    dispatch(this.faceWorker, this.faceInFlight, (b) => (this.faceInFlight = b));
    dispatch(this.handWorker, this.handInFlight, (b) => (this.handInFlight = b));
    dispatch(this.poseWorker, this.poseInFlight, (b) => (this.poseInFlight = b));
  }

  private handleWorkerResult(kind: 'face' | 'hands' | 'pose', msg: Record<string, unknown>): void {
    const ts = Number(msg['timestamp'] ?? performance.now());
    const inferenceMs = Number(msg['inferenceMs'] ?? 0);

    if (kind === 'face') {
      this.faceInFlight = false;
      const blendshapes = (msg['blendshapes'] as FaceBlendshapeScore[] | undefined) ?? [];
      const matrix = msg['transformationMatrix'] as number[] | undefined;
      const faceCount = Number(msg['faceCount'] ?? 0);
      const retargeted = this.faceRetargeting.update(
        faceCount > 0
          ? {
              timestamp: ts,
              inferenceMs,
              blendshapes,
              ...(matrix ? { transformationMatrix: matrix } : {}),
            }
          : undefined,
        ts,
      );
      if (retargeted && retargeted.state === 'tracking') {
        this.fusion.submitFace(
          ts,
          retargeted.weights,
          retargeted.lookAt,
          retargeted.headRotation,
        );
      }
      this.session.scheduler.submit({ source: 'face', timestamp: ts, inferenceMs, data: retargeted });
    } else if (kind === 'hands') {
      this.handInFlight = false;
      const rawHands = (msg['hands'] as Record<string, unknown>[] | undefined) ?? [];
      const detections: HandDetection[] = rawHands.flatMap((h) => {
        const handedness = handednessLabel(String(h['handedness'] ?? ''));
        if (!handedness) return [];
        return [
          {
            handedness,
            handednessScore: Number(h['handednessScore'] ?? 0.8),
            landmarks: h['landmarks'] as HandDetection['landmarks'],
            worldLandmarks: h['worldLandmarks'] as HandDetection['worldLandmarks'],
          },
        ];
      });
      const trackedHands = this.handAssociator.associate(detections);
      const frame = {
        timestamp: ts,
        width: Number(msg['width'] ?? 640),
        height: Number(msg['height'] ?? 480),
        inferenceMs,
        hands: trackedHands,
      };
      const poses = this.handRetargeting.update(frame);
      this.fusion.submitHands(frame, poses);
      this.updateHandOverlay(frame.hands);
      this.session.scheduler.submit({ source: 'hands', timestamp: ts, inferenceMs, data: poses });
    } else if (kind === 'pose') {
      this.poseInFlight = false;
      const landmarks = (msg['landmarks'] as PoseFrame['landmarks'] | undefined) ?? [];
      const frame: PoseFrame = {
        timestamp: ts,
        inferenceMs,
        width: Number(msg['width'] ?? 640),
        height: Number(msg['height'] ?? 480),
        landmarks,
      };
      const upperPose = retargetUpperBodyBones(frame, {
        mode: 'upper-body',
        mirrorX: this.config().mirrorMode,
        minimumVisibility: 0.42,
        armLengths: [0.29, 0.26],
        poleDistance: 0.25,
      });
      if (upperPose.leftConfidence > 0 || upperPose.rightConfidence > 0) {
        this.fusion.submitPose(upperPose);
      }
      this.updatePoseOverlay(landmarks);
      this.session.scheduler.submit({ source: 'pose', timestamp: ts, inferenceMs, data: upperPose });
    }

    this.applyFusedToRig(performance.now());
  }

  private applyFusedToRig(now: number): void {
    const fused: FusedAvatarMotion = this.fusion.fuse(now);
    const diag = this.host?.setFusedMotion(fused);
    this.regionStatus.set(fused.status);
    this.updatedBonesCount.set(diag?.updatedBones ?? fused.updatedBonesCount);
    this.frameCount.update((c) => c + 1);
    this.session.scheduler.createFrame(now);
    this.metrics.set(this.session.scheduler.metrics());
    this.refreshBoneSnapshot();
  }

  private refreshBoneSnapshot(): void {
    this.boneSnapshot.set(this.host?.inspectBone(this.selectedBone()));
  }

  private updatePoseOverlay(landmarks: PoseFrame['landmarks']): void {
    const mirror = this.config().mirrorMode;
    const pts = [11, 12, 13, 14, 15, 16].flatMap((id) => {
      const lm = landmarks[id];
      if (!lm || lm.visibility < 0.4) return [];
      return [{ id, x: (mirror ? 1 - lm.x : lm.x) * 100, y: lm.y * 100 }];
    });
    this.poseOverlayPoints.set(pts);
  }

  private updateHandOverlay(hands: readonly { handedness: string; landmarks: readonly { x: number; y: number }[] }[]): void {
    const mirror = this.config().mirrorMode;
    const lines: { side: string; x1: number; y1: number; x2: number; y2: number }[] = [];
    for (const hand of hands) {
      for (const [a, b] of HAND_CONNECTIONS) {
        const p1 = hand.landmarks[a];
        const p2 = hand.landmarks[b];
        if (!p1 || !p2) continue;
        lines.push({
          side: hand.handedness,
          x1: (mirror ? 1 - p1.x : p1.x) * 100,
          y1: p1.y * 100,
          x2: (mirror ? 1 - p2.x : p2.x) * 100,
          y2: p2.y * 100,
        });
      }
    }
    this.handOverlayLines.set(lines);
  }

  private advanceReplay(): void {
    if (this.session.state !== 'running') return;
    const now = this.replayEpoch + this.replayTick * 33;
    const phase = Math.sin(this.replayTick / 12);
    const waveAngle = 0.65 + phase * 0.45;
    this.session.scheduler.recordRenderFrame(now);

    for (const [index, source] of REPLAY_SOURCES[this.profile()].entries()) {
      this.session.scheduler.submit({
        source,
        timestamp: now - index * 4,
        inferenceMs: [8.5, 12.2, 6.4][index] ?? 9,
        data: { fixtureIndex: this.replayTick % 120, phase },
      });
    }

    if (this.profile() === 'upper-body' || this.profile() === 'complete') {
      const half = waveAngle * 0.5;
      const rightUp: QuaternionValue = { x: -Math.sin(half) * 0.4, y: 0, z: Math.sin(half) * 0.9, w: Math.cos(half) };
      this.fusion.submitPose({
        timestamp: now,
        upperArmRight: rightUp,
        leftConfidence: 0.9,
        rightConfidence: 0.9,
        partialLeft: false,
        partialRight: false,
      });
    }
    if (this.profile() === 'face' || this.profile() === 'complete') {
      this.fusion.submitFace(
        now,
        { smile: 0.4 + Math.max(0, phase) * 0.4 },
        { yawRadians: phase * 0.15, pitchRadians: 0 },
        { x: 0, y: Math.sin(phase * 0.12), z: 0, w: Math.cos(phase * 0.12) },
      );
    }

    this.applyFusedToRig(now);
    this.replayTick += 1;
  }

  private stopWorkers(): void {
    for (const worker of [this.faceWorker, this.handWorker, this.poseWorker]) {
      if (!worker) continue;
      worker.postMessage({ type: 'dispose' });
      worker.terminate();
    }
    this.faceWorker = undefined;
    this.handWorker = undefined;
    this.poseWorker = undefined;
    this.faceInFlight = false;
    this.handInFlight = false;
    this.poseInFlight = false;
  }

  private stopTimer(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }
}

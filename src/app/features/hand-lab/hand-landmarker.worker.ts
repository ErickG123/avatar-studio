import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { resolveVisionAssetUrl } from '../../core/assets/asset-url';
import type {
  HandTrackingThresholds,
  NormalizedHandLandmark,
  WorldHandLandmark,
} from '../../engines/tracking/hand-tracking.model';

type WorkerCommand =
  | {
      readonly type: 'initialize';
      readonly baseUri: string;
      readonly thresholds: HandTrackingThresholds;
    }
  | {
      readonly type: 'frame';
      readonly requestId: number;
      readonly timestamp: number;
      readonly width: number;
      readonly height: number;
      readonly bitmap: ImageBitmap;
    }
  | { readonly type: 'dispose' };
type WorkerResponse =
  | { readonly type: 'ready' }
  | { readonly type: 'error'; readonly message: string }
  | {
      readonly type: 'result';
      readonly requestId: number;
      readonly timestamp: number;
      readonly width: number;
      readonly height: number;
      readonly inferenceMs: number;
      readonly hands: readonly {
        readonly handedness: string;
        readonly handednessScore: number;
        readonly landmarks: readonly NormalizedHandLandmark[];
        readonly worldLandmarks: readonly WorldHandLandmark[];
      }[];
    };

let landmarker: HandLandmarker | undefined;

self.addEventListener('message', (event: MessageEvent<WorkerCommand>) => {
  const command = event.data;
  if (command.type === 'initialize') void initialize(command.baseUri, command.thresholds);
  else if (command.type === 'frame') processFrame(command);
  else {
    landmarker?.close();
    landmarker = undefined;
    self.close();
  }
});

async function initialize(baseUri: string, thresholds: HandTrackingThresholds): Promise<void> {
  try {
    const base = new URL(baseUri, self.location.href);
    if (base.origin !== self.location.origin)
      throw new Error('Vision assets must use the current origin.');
    // FilesetResolver appends the WASM filename itself; avoid a trailing slash here.
    const fileset = await FilesetResolver.forVisionTasks(new URL('assets/vision', base).href, true);
    landmarker = await HandLandmarker.createFromOptions(fileset, {
      baseOptions: {
        modelAssetPath: resolveVisionAssetUrl(base.href, 'hand_landmarker.task').href,
        delegate: 'CPU',
      },
      runningMode: 'VIDEO',
      numHands: 2,
      minHandDetectionConfidence: thresholds.detection,
      minHandPresenceConfidence: thresholds.presence,
      minTrackingConfidence: thresholds.tracking,
    });
    post({ type: 'ready' });
  } catch (error) {
    post({
      type: 'error',
      message: error instanceof Error ? error.message : 'Hand Landmarker initialization failed.',
    });
  }
}

function processFrame(command: Extract<WorkerCommand, { type: 'frame' }>): void {
  const start = performance.now();
  try {
    if (!landmarker) throw new Error('Hand Landmarker is not initialized.');
    const result = landmarker.detectForVideo(command.bitmap, command.timestamp);
    const hands = result.landmarks.map((points, index) => {
      const category = result.handedness[index]?.[0];
      return {
        handedness: category?.categoryName ?? category?.displayName ?? 'Unknown',
        handednessScore: category?.score ?? 0,
        landmarks: points.map((point) => ({ x: point.x, y: point.y, z: point.z })),
        worldLandmarks: (result.worldLandmarks[index] ?? []).map((point) => ({
          x: point.x,
          y: point.y,
          z: point.z,
        })),
      };
    });
    post({
      type: 'result',
      requestId: command.requestId,
      timestamp: command.timestamp,
      width: command.width,
      height: command.height,
      inferenceMs: performance.now() - start,
      hands,
    });
  } catch (error) {
    post({
      type: 'error',
      message: error instanceof Error ? error.message : 'Hand inference failed.',
    });
  } finally {
    command.bitmap.close();
  }
}

function post(response: WorkerResponse): void {
  self.postMessage(response);
}

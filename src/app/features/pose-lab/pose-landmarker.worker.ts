import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import { resolveVisionAssetUrl } from '../../core/assets/asset-url';
import type { PoseLandmark } from '../../engines/avatar/body-pose.model';

type Command =
  | { readonly type: 'initialize'; readonly baseUri: string }
  | {
      readonly type: 'frame';
      readonly requestId: number;
      readonly timestamp: number;
      readonly width: number;
      readonly height: number;
      readonly bitmap: ImageBitmap;
    }
  | { readonly type: 'dispose' };
type Response =
  | { readonly type: 'ready' }
  | { readonly type: 'error'; readonly message: string }
  | {
      readonly type: 'result';
      readonly requestId: number;
      readonly timestamp: number;
      readonly width: number;
      readonly height: number;
      readonly inferenceMs: number;
      readonly landmarks: readonly PoseLandmark[];
    };

let landmarker: PoseLandmarker | undefined;
self.addEventListener('message', (event: MessageEvent<Command>) => {
  if (event.data.type === 'initialize') void initialize(event.data.baseUri);
  else if (event.data.type === 'frame') processFrame(event.data);
  else {
    landmarker?.close();
    landmarker = undefined;
    self.close();
  }
});

async function initialize(baseUri: string): Promise<void> {
  try {
    const base = new URL(baseUri, self.location.href);
    if (base.origin !== self.location.origin)
      throw new Error('Pose assets must use the current origin.');
    const fileset = await FilesetResolver.forVisionTasks(new URL('assets/vision', base).href, true);
    landmarker = await PoseLandmarker.createFromOptions(fileset, {
      baseOptions: {
        modelAssetPath: resolveVisionAssetUrl(base.href, 'pose_landmarker_lite.task').href,
        delegate: 'CPU',
      },
      runningMode: 'VIDEO',
      numPoses: 1,
      minPoseDetectionConfidence: 0.5,
      minPosePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
      outputSegmentationMasks: false,
    });
    post({ type: 'ready' });
  } catch (error) {
    post({
      type: 'error',
      message: error instanceof Error ? error.message : 'Pose initialization failed.',
    });
  }
}

function processFrame(command: Extract<Command, { type: 'frame' }>): void {
  const start = performance.now();
  try {
    if (!landmarker) throw new Error('Pose Landmarker is not initialized.');
    const result = landmarker.detectForVideo(command.bitmap, command.timestamp);
    const landmarks = (result.landmarks[0] ?? []).map((point) => ({
      x: point.x,
      y: point.y,
      z: point.z,
      visibility: point.visibility ?? 0,
      presence: point.presence ?? point.visibility ?? 0,
    }));
    post({
      type: 'result',
      requestId: command.requestId,
      timestamp: command.timestamp,
      width: command.width,
      height: command.height,
      inferenceMs: performance.now() - start,
      landmarks,
    });
    result.close();
  } catch (error) {
    post({
      type: 'error',
      message: error instanceof Error ? error.message : 'Pose inference failed.',
    });
  } finally {
    command.bitmap.close();
  }
}
function post(response: Response): void {
  self.postMessage(response);
}

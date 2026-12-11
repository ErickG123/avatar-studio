import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { resolveVisionAssetUrl } from '../../core/assets/asset-url';
import type { FaceBlendshapeScore } from '../../engines/avatar/face-retargeting.model';

type FaceWorkerCommand =
  | { readonly type: 'initialize'; readonly baseUri: string }
  | {
      readonly type: 'frame';
      readonly requestId: number;
      readonly timestamp: number;
      readonly bitmap: ImageBitmap;
    }
  | { readonly type: 'dispose' };

type FaceWorkerResponse =
  | { readonly type: 'ready' }
  | { readonly type: 'error'; readonly message: string }
  | {
      readonly type: 'result';
      readonly requestId: number;
      readonly timestamp: number;
      readonly inferenceMs: number;
      readonly faceCount: number;
      readonly blendshapes: readonly FaceBlendshapeScore[];
      readonly transformationMatrix?: readonly number[];
    };

let landmarker: FaceLandmarker | undefined;

self.addEventListener('message', (event: MessageEvent<FaceWorkerCommand>) => {
  const command = event.data;
  if (command.type === 'initialize') void initialize(command.baseUri);
  else if (command.type === 'frame') processFrame(command);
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
      throw new Error('Face model assets must stay on the current origin.');
    const fileset = await FilesetResolver.forVisionTasks(new URL('assets/vision', base).href, true);
    landmarker = await FaceLandmarker.createFromOptions(fileset, {
      baseOptions: {
        modelAssetPath: resolveVisionAssetUrl(base.href, 'face_landmarker.task').href,
        delegate: 'CPU',
      },
      runningMode: 'VIDEO',
      numFaces: 1,
      minFaceDetectionConfidence: 0.5,
      minFacePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: true,
    });
    post({ type: 'ready' });
  } catch (error) {
    post({
      type: 'error',
      message: error instanceof Error ? error.message : 'Face Landmarker initialization failed.',
    });
  }
}

function processFrame(command: Extract<FaceWorkerCommand, { type: 'frame' }>): void {
  const started = performance.now();
  try {
    if (!landmarker) throw new Error('Face Landmarker is not initialized.');
    const result = landmarker.detectForVideo(command.bitmap, command.timestamp);
    const blendshapes =
      result.faceBlendshapes[0]?.categories.map(({ categoryName, score }) => ({
        categoryName,
        score,
      })) ?? [];
    const matrix = result.facialTransformationMatrixes[0]?.data;
    post({
      type: 'result',
      requestId: command.requestId,
      timestamp: command.timestamp,
      inferenceMs: performance.now() - started,
      faceCount: result.faceLandmarks.length,
      blendshapes,
      ...(matrix ? { transformationMatrix: matrix } : {}),
    });
  } catch (error) {
    post({
      type: 'error',
      message: error instanceof Error ? error.message : 'Face inference failed.',
    });
  } finally {
    command.bitmap.close();
  }
}

function post(response: FaceWorkerResponse): void {
  self.postMessage(response);
}

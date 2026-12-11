import type {
  CameraDeviceOption,
  CameraFrameSample,
  CameraSettings,
  CameraState,
} from './camera.model';

export class CameraCaptureService {
  private stream: MediaStream | undefined;
  private video: HTMLVideoElement | undefined;
  private frameHandle = 0;
  private animationHandle = 0;
  private disposed = false;
  private lastTimestamp = -1;
  private readonly stateChanged: (state: CameraState) => void;
  private readonly frameReceived: (frame: CameraFrameSample) => void;

  constructor(
    stateChanged: (state: CameraState) => void,
    frameReceived: (frame: CameraFrameSample) => void,
  ) {
    this.stateChanged = stateChanged;
    this.frameReceived = frameReceived;
    document.addEventListener('visibilitychange', this.onVisibilityChange);
  }

  async listDevices(): Promise<readonly CameraDeviceOption[]> {
    if (!navigator.mediaDevices?.enumerateDevices)
      throw new Error('Camera device enumeration is unavailable.');
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices
      .filter((device) => device.kind === 'videoinput')
      .map((device, index) => ({
        deviceId: device.deviceId,
        label: device.label || `Camera ${index + 1}`,
      }));
  }

  async start(video: HTMLVideoElement, settings: CameraSettings): Promise<void> {
    if (this.disposed) throw new Error('Camera capture has been disposed.');
    if (!window.isSecureContext) {
      this.stateChanged('unavailable');
      throw new Error('Camera access requires HTTPS or localhost.');
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      this.stateChanged('unavailable');
      throw new Error('This browser does not provide camera capture.');
    }
    this.stop();
    this.stateChanged('requesting');
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          ...(settings.deviceId ? { deviceId: { exact: settings.deviceId } } : {}),
          width: { ideal: settings.width },
          height: { ideal: settings.height },
          frameRate: { ideal: settings.frameRate, max: settings.frameRate },
        },
      });
      this.stream = media;
      this.video = video;
      video.srcObject = media;
      video.muted = true;
      await video.play();
      for (const track of media.getVideoTracks())
        track.addEventListener('ended', this.onTrackEnded);
      this.stateChanged('active');
      this.scheduleFrame();
    } catch (error) {
      this.stopTracks();
      const name = error instanceof DOMException ? error.name : '';
      this.stateChanged(
        name === 'NotAllowedError' || name === 'PermissionDeniedError'
          ? 'denied'
          : name === 'NotFoundError' || name === 'DevicesNotFoundError'
            ? 'unavailable'
            : 'error',
      );
      throw error;
    }
  }

  stop(): void {
    this.cancelFrame();
    this.stopTracks();
    this.stateChanged('idle');
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.cancelFrame();
    this.stopTracks();
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
  }

  private stopTracks(): void {
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.removeEventListener('ended', this.onTrackEnded);
        track.stop();
      }
    }
    if (this.video) this.video.srcObject = null;
    this.stream = undefined;
    this.video = undefined;
  }

  private scheduleFrame(): void {
    if (document.hidden || !this.stream || !this.video || this.disposed) return;
    const callback = (timestamp: number): void => {
      this.frameHandle = 0;
      this.animationHandle = 0;
      if (!this.stream || !this.video || this.disposed) return;
      if (timestamp > this.lastTimestamp) {
        this.lastTimestamp = timestamp;
        this.frameReceived({
          timestamp,
          width: this.video.videoWidth,
          height: this.video.videoHeight,
        });
      }
      this.scheduleFrame();
    };
    if (this.video.requestVideoFrameCallback)
      this.frameHandle = this.video.requestVideoFrameCallback(callback);
    else this.animationHandle = requestAnimationFrame(callback);
  }

  private cancelFrame(): void {
    if (this.frameHandle && this.video?.cancelVideoFrameCallback)
      this.video.cancelVideoFrameCallback(this.frameHandle);
    if (this.animationHandle) cancelAnimationFrame(this.animationHandle);
    this.frameHandle = 0;
    this.animationHandle = 0;
  }

  private readonly onTrackEnded = (): void => this.stop();
  private readonly onVisibilityChange = (): void => {
    this.cancelFrame();
    if (!document.hidden) this.scheduleFrame();
  };
}

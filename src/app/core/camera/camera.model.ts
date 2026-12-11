export type CameraState = 'idle' | 'requesting' | 'active' | 'denied' | 'unavailable' | 'error';
export interface CameraDeviceOption {
  readonly deviceId: string;
  readonly label: string;
}
export interface CameraSettings {
  readonly deviceId?: string;
  readonly width: number;
  readonly height: number;
  readonly frameRate: number;
}
export interface CameraFrameSample {
  readonly timestamp: number;
  readonly width: number;
  readonly height: number;
}

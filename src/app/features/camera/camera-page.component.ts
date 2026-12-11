import { Component, afterNextRender, signal, viewChild } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import type { ElementRef, OnDestroy } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { CameraCaptureService } from '../../core/camera/camera-capture.service';
import type {
  CameraDeviceOption,
  CameraFrameSample,
  CameraSettings,
  CameraState,
} from '../../core/camera/camera.model';

@Component({
  selector: 'af-camera-page',
  imports: [DecimalPipe, TranslocoPipe],
  templateUrl: './camera-page.component.html',
  styleUrl: './camera-page.component.scss',
})
export class CameraPageComponent implements OnDestroy {
  private readonly videoRef = viewChild.required<ElementRef<HTMLVideoElement>>('preview');
  private capture: CameraCaptureService | undefined;
  readonly state = signal<CameraState>('idle');
  readonly devices = signal<readonly CameraDeviceOption[]>([]);
  readonly selectedDevice = signal('');
  readonly width = signal(1280);
  readonly height = signal(720);
  readonly frameRate = signal(30);
  readonly mirrorPreview = signal(true);
  readonly latestFrame = signal<CameraFrameSample | undefined>(undefined);
  readonly message = signal('');

  constructor() {
    afterNextRender(() => {
      this.capture = new CameraCaptureService(
        (state) => this.state.set(state),
        (frame) => this.latestFrame.set(frame),
      );
    });
  }

  async enumerateDevices(): Promise<void> {
    try {
      this.devices.set((await this.capture?.listDevices()) ?? []);
      this.message.set('');
    } catch {
      this.message.set('camera.enumerateError');
    }
  }
  async startCamera(): Promise<void> {
    const settings: CameraSettings = {
      deviceId: this.selectedDevice() || undefined,
      width: this.width(),
      height: this.height(),
      frameRate: this.frameRate(),
    };
    try {
      await this.capture?.start(this.videoRef().nativeElement, settings);
      this.message.set('');
    } catch {
      const current = this.state();
      this.message.set(
        current === 'denied'
          ? 'camera.deniedHelp'
          : current === 'unavailable'
            ? 'camera.unavailableHelp'
            : 'camera.errorHelp',
      );
    }
  }
  stopCamera(): void {
    this.capture?.stop();
    this.latestFrame.set(undefined);
  }
  toggleMirror(): void {
    this.mirrorPreview.update((value) => !value);
  }
  selectDevice(event: Event): void {
    if (event.target instanceof HTMLSelectElement) this.selectedDevice.set(event.target.value);
  }
  setResolution(event: Event): void {
    if (!(event.target instanceof HTMLSelectElement)) return;
    const [width, height] = event.target.value.split('x').map(Number);
    if (Number.isFinite(width) && Number.isFinite(height)) {
      this.width.set(width);
      this.height.set(height);
    }
  }
  setFrameRate(event: Event): void {
    if (event.target instanceof HTMLSelectElement) this.frameRate.set(Number(event.target.value));
  }
  ngOnDestroy(): void {
    this.capture?.dispose();
  }
}

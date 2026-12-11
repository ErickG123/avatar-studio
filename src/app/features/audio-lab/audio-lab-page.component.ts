import { DecimalPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import type { OnDestroy } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { analyzeAudioSamples } from '../../engines/audio/audio-analysis';
import { DEFAULT_AUDIO_OPTIONS } from '../../engines/audio/audio-analysis.model';

@Component({
  selector: 'af-audio-lab-page',
  imports: [DecimalPipe, TranslocoPipe],
  templateUrl: './audio-lab-page.component.html',
  styleUrl: './audio-lab-page.component.scss',
})
export class AudioLabPageComponent implements OnDestroy {
  readonly devices = signal<MediaDeviceInfo[]>([]);
  readonly selectedDevice = signal('');
  readonly running = signal(false);
  readonly muted = signal(false);
  readonly level = signal(0);
  readonly jawOpen = signal(0);
  readonly viseme = signal('closed');
  readonly error = signal('');
  readonly sensitivity = signal(2.4);
  private stream: MediaStream | undefined;
  private context: AudioContext | undefined;
  private frameId = 0;

  async start(): Promise<void> {
    await this.stop();
    this.error.set('');
    try {
      const deviceId = this.selectedDevice();
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: deviceId ? { deviceId: { exact: deviceId } } : true,
        video: false,
      });
      this.context = new AudioContext();
      const source = this.context.createMediaStreamSource(this.stream);
      const analyser = this.context.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      const spectrum = new Float32Array(analyser.frequencyBinCount);
      this.running.set(true);
      const tick = (): void => {
        if (!this.running() || !this.context) return;
        analyser.getFloatTimeDomainData(samples);
        analyser.getFloatFrequencyData(spectrum);
        let weighted = 0;
        let total = 0;
        for (let index = 0; index < spectrum.length; index += 1) {
          const magnitude = 10 ** ((spectrum[index] ?? -120) / 20);
          weighted += index * (this.context!.sampleRate / analyser.fftSize) * magnitude;
          total += magnitude;
        }
        const centroid = total > 0 ? weighted / total : undefined;
        const frame = analyzeAudioSamples(
          samples,
          this.level(),
          {
            ...DEFAULT_AUDIO_OPTIONS,
            sensitivity: this.sensitivity(),
          },
          centroid,
        );
        this.level.set(frame.level);
        this.jawOpen.set(this.muted() ? 0 : frame.jawOpen);
        this.viseme.set(this.muted() ? 'closed' : frame.viseme);
        this.frameId = requestAnimationFrame(tick);
      };
      tick();
      this.devices.set(
        (await navigator.mediaDevices.enumerateDevices()).filter(
          (device) => device.kind === 'audioinput',
        ),
      );
    } catch (reason) {
      this.error.set(reason instanceof Error ? reason.message : 'Microphone access failed.');
      await this.stop();
    }
  }

  async stop(): Promise<void> {
    this.running.set(false);
    cancelAnimationFrame(this.frameId);
    for (const track of this.stream?.getTracks() ?? []) track.stop();
    this.stream = undefined;
    await this.context?.close().catch(() => undefined);
    this.context = undefined;
    this.level.set(0);
    this.jawOpen.set(0);
    this.viseme.set('closed');
  }

  async selectDevice(event: Event): Promise<void> {
    if (!(event.target instanceof HTMLSelectElement)) return;
    this.selectedDevice.set(event.target.value);
    if (this.running()) await this.start();
  }

  setSensitivity(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    const value = Number(event.target.value);
    if (Number.isFinite(value)) this.sensitivity.set(value);
  }

  ngOnDestroy(): void {
    void this.stop();
  }
}

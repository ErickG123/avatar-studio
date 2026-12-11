import { Component, afterNextRender, signal, viewChild } from '@angular/core';
import type { ElementRef, OnDestroy } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { SceneHost } from '../../engines/rendering/scene-host';
import type {
  CameraPreset,
  RendererMetrics,
  RendererStatus,
  SceneSelection,
} from '../../engines/rendering/rendering.model';

@Component({
  selector: 'af-scene-viewport',
  imports: [DecimalPipe, TranslocoPipe],
  templateUrl: './scene-viewport.component.html',
  styleUrl: './scene-viewport.component.scss',
})
export class SceneViewportComponent implements OnDestroy {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private host: SceneHost | undefined;
  private lastMetricsUpdate = 0;
  readonly status = signal<RendererStatus | 'initializing'>('initializing');
  readonly metrics = signal<RendererMetrics | undefined>(undefined);
  readonly selection = signal<SceneSelection | undefined>(undefined);
  readonly gridVisible = signal(true);
  readonly axesVisible = signal(true);
  readonly shadowsVisible = signal(true);
  readonly presets: readonly { id: CameraPreset; label: string }[] = [
    { id: 'front', label: 'viewport.front' },
    { id: 'side', label: 'viewport.side' },
    { id: 'back', label: 'viewport.back' },
    { id: 'threeQuarter', label: 'viewport.threeQuarter' },
  ];

  constructor() {
    afterNextRender(() => {
      this.host = new SceneHost(
        this.canvas().nativeElement,
        (metrics) => {
          const now = performance.now();
          if (now - this.lastMetricsUpdate < 500) return;
          this.lastMetricsUpdate = now;
          this.metrics.set(metrics);
        },
        (status) => this.status.set(status),
        (selection) => this.selection.set(selection),
      );
    });
  }

  setPreset(preset: CameraPreset): void {
    this.host?.setPreset(preset);
  }
  resetCamera(): void {
    this.host?.resetCamera();
  }
  toggleHelpers(event: Event, type: 'grid' | 'axes'): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    if (type === 'grid') this.gridVisible.set(event.target.checked);
    else this.axesVisible.set(event.target.checked);
    this.host?.setHelpersVisible(this.gridVisible(), this.axesVisible());
  }

  toggleShadows(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    this.shadowsVisible.set(event.target.checked);
    this.host?.setShadowsEnabled(event.target.checked);
  }

  ngOnDestroy(): void {
    this.host?.dispose();
  }
}

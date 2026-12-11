import { Component, afterNextRender, signal, viewChild } from '@angular/core';
import type { ElementRef, OnDestroy } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { SceneLibraryStore } from '../../core/storage/scene-library.store';
import { parseSceneRecipe } from '../../engines/scenes/scene-recipes';
import { SCENE_PRESETS } from '../../engines/scenes/scene-recipe.model';
import type { SceneRecipe } from '../../engines/scenes/scene-recipe.model';
import { SceneHost } from '../../engines/rendering/scene-host';
import type { RendererMetrics, RendererStatus } from '../../engines/rendering/rendering.model';

@Component({
  selector: 'af-scene-studio-page',
  imports: [TranslocoPipe],
  templateUrl: './scene-studio-page.component.html',
  styleUrl: './scene-studio-page.component.scss',
})
export class SceneStudioPageComponent implements OnDestroy {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly store = new SceneLibraryStore();
  private host: SceneHost | undefined;
  private objectUrl: string | undefined;
  readonly presets = SCENE_PRESETS;
  readonly selected = signal<SceneRecipe>(SCENE_PRESETS[0]!);
  readonly saved = signal<SceneRecipe[]>([]);
  readonly status = signal<RendererStatus | 'initializing'>('initializing');
  readonly drawCalls = signal(0);
  readonly message = signal('');
  readonly presentation = signal(false);
  readonly reducedMotion = signal(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  readonly backdrop = signal('linear-gradient(145deg, #171b25, #202b3a)');

  constructor() {
    afterNextRender(() => {
      this.host = new SceneHost(
        this.canvas().nativeElement,
        (metrics: RendererMetrics) => this.drawCalls.set(metrics.drawCalls),
        (status) => this.status.set(status),
        () => {},
        true,
      );
      this.apply(this.selected());
      void this.refresh();
      document.addEventListener('fullscreenchange', this.onFullscreenChange);
    });
  }

  async refresh(): Promise<void> {
    try {
      this.saved.set(await this.store.list());
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Could not load scenes.');
    }
  }

  selectPreset(event: Event): void {
    if (!(event.target instanceof HTMLSelectElement)) return;
    const id = event.target.value;
    const recipe = [...this.presets, ...this.saved()].find((scene) => scene.id === id);
    if (recipe) this.apply(recipe);
  }

  setColor(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    const recipe = parseSceneRecipe({
      ...this.selected(),
      preset: 'custom',
      id: crypto.randomUUID(),
      name: 'Custom',
      backgroundColor: event.target.value,
      backgroundMode: 'solid',
      updatedAt: new Date().toISOString(),
    });
    this.apply(recipe);
  }

  setMode(event: Event): void {
    if (!(event.target instanceof HTMLSelectElement)) return;
    const mode = event.target.value;
    if (mode !== 'solid' && mode !== 'transparent' && mode !== 'chroma') return;
    this.apply(
      parseSceneRecipe({
        ...this.selected(),
        backgroundMode: mode,
        updatedAt: new Date().toISOString(),
      }),
    );
  }

  setFraming(event: Event): void {
    if (!(event.target instanceof HTMLSelectElement)) return;
    const framing = event.target.value;
    if (framing !== 'bust' && framing !== 'full-body') return;
    this.apply(
      parseSceneRecipe({ ...this.selected(), framing, updatedAt: new Date().toISOString() }),
    );
  }

  setEffect(effect: 'aura' | 'particles', event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    this.apply(
      parseSceneRecipe({
        ...this.selected(),
        effects: { ...this.selected().effects, [effect]: event.target.checked },
        updatedAt: new Date().toISOString(),
      }),
    );
  }

  async save(): Promise<void> {
    const recipe = parseSceneRecipe({ ...this.selected(), updatedAt: new Date().toISOString() });
    try {
      await this.store.save(recipe);
      this.message.set('');
      await this.refresh();
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Could not save scene.');
    }
  }

  async enterPresentation(): Promise<void> {
    const stage = this.canvas().nativeElement.parentElement;
    try {
      await stage?.requestFullscreen();
      this.presentation.set(document.fullscreenElement === stage);
    } catch {
      this.message.set('Fullscreen presentation is unavailable in this browser.');
    }
  }

  async exitPresentation(): Promise<void> {
    if (document.fullscreenElement) await document.exitFullscreen();
    this.presentation.set(false);
  }

  async loadBackground(event: Event): Promise<void> {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const file = input.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 10_000_000) {
      this.message.set('Choose a PNG, JPEG or WebP image up to 10 MB.');
      input.value = '';
      return;
    }
    this.revokeImage();
    this.objectUrl = URL.createObjectURL(file);
    this.backdrop.set(`center / cover no-repeat url("${this.objectUrl}")`);
    this.host?.applyScene(this.selected(), false);
    input.value = '';
    this.message.set('');
  }

  clearBackground(): void {
    this.revokeImage();
    this.apply(this.selected());
    this.backdrop.set(this.backgroundFor(this.selected()));
  }

  ngOnDestroy(): void {
    document.removeEventListener('fullscreenchange', this.onFullscreenChange);
    this.revokeImage();
    this.host?.dispose();
  }

  private apply(recipe: SceneRecipe): void {
    this.selected.set(recipe);
    this.host?.applyScene(recipe, !this.objectUrl);
    this.backdrop.set(this.objectUrl ? this.importedBackgroundStyle() : this.backgroundFor(recipe));
  }

  private backgroundFor(recipe: SceneRecipe): string {
    if (recipe.backgroundMode === 'transparent')
      return 'repeating-conic-gradient(#303642 0 25%, #20242d 0 50%) 50% / 24px 24px';
    if (recipe.backgroundMode === 'chroma') return '#00b140';
    if (recipe.preset === 'manga')
      return 'radial-gradient(circle at 50% 30%, #7651bc, #25143f 70%)';
    if (recipe.preset === 'corporate-future')
      return 'linear-gradient(135deg, #174957, #101d2b 75%)';
    return `linear-gradient(145deg, ${recipe.backgroundColor}, #202b3a)`;
  }

  private revokeImage(): void {
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    this.objectUrl = undefined;
  }

  private importedBackgroundStyle(): string {
    return this.objectUrl ? `center / cover no-repeat url("${this.objectUrl}")` : '';
  }

  private readonly onFullscreenChange = (): void => {
    this.presentation.set(document.fullscreenElement === this.canvas().nativeElement.parentElement);
  };
}

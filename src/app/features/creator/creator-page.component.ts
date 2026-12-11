import { Component, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  createDefaultRecipe,
  parseRecipeJson,
  RecipeHistory,
  serializeRecipe,
} from '../../engines/avatar/avatar-recipes';
import type { AvatarRecipe } from '../../engines/avatar/avatar-recipe.model';
import { AvatarLibraryStore } from '../../core/storage/avatar-library.store';
import {
  createProceduralMascot,
  disposeProceduralMascot,
} from '../../engines/avatar/procedural-mascot';
import { exportSceneToGlb, importAvatarFile } from '../../engines/avatar/avatar-io';
import type { ImportedAvatarInfo } from '../../engines/avatar/avatar-io.model';
import type { OnDestroy } from '@angular/core';

@Component({
  selector: 'af-creator-page',
  imports: [TranslocoPipe],
  templateUrl: './creator-page.component.html',
  styleUrl: './creator-page.component.scss',
})
export class CreatorPageComponent implements OnDestroy {
  readonly colorFields: readonly {
    key: 'skinTone' | 'hairColor' | 'eyeColor' | 'armorColor' | 'accentColor';
  }[] = [
    { key: 'skinTone' },
    { key: 'hairColor' },
    { key: 'eyeColor' },
    { key: 'armorColor' },
    { key: 'accentColor' },
  ];
  private readonly store = new AvatarLibraryStore();
  private history = new RecipeHistory(createDefaultRecipe());
  readonly recipe = signal(this.history.current());
  readonly message = signal('');
  readonly isBusy = signal(false);
  readonly modelInfo = signal<ImportedAvatarInfo | undefined>(undefined);

  updateNumber(
    key: 'heightMeters' | 'shoulderWidthMeters' | 'headScale' | 'seed',
    event: Event,
  ): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    const value = Number(event.target.value);
    if (!Number.isFinite(value)) return;
    this.commit({ ...this.recipe(), [key]: value, updatedAt: new Date().toISOString() });
  }
  updateText(
    key: 'name' | 'skinTone' | 'hairColor' | 'eyeColor' | 'armorColor' | 'accentColor',
    event: Event,
  ): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    this.commit({
      ...this.recipe(),
      [key]: event.target.value,
      updatedAt: new Date().toISOString(),
    });
  }
  undo(): void {
    this.recipe.set(this.history.undo());
  }
  redo(): void {
    this.recipe.set(this.history.redo());
  }
  reset(): void {
    this.history = new RecipeHistory(createDefaultRecipe());
    this.recipe.set(this.history.current());
  }
  async save(): Promise<void> {
    this.isBusy.set(true);
    try {
      await this.store.save(this.recipe());
      this.message.set('creator.saved');
    } catch {
      this.message.set('creator.storageError');
    } finally {
      this.isBusy.set(false);
    }
  }
  exportJson(): void {
    const url = URL.createObjectURL(
      new Blob([serializeRecipe(this.recipe())], { type: 'application/json' }),
    );
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${this.recipe().id}.avatarforge.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }
  async importFile(event: Event): Promise<void> {
    if (!(event.target instanceof HTMLInputElement)) return;
    const file = event.target.files?.item(0);
    if (!file) return;
    try {
      this.commit(parseRecipeJson(await file.text()));
      this.message.set('creator.imported');
    } catch {
      this.message.set('creator.importError');
    }
    event.target.value = '';
  }
  async importModel(event: Event): Promise<void> {
    if (!(event.target instanceof HTMLInputElement)) return;
    const file = event.target.files?.item(0);
    if (!file) return;
    try {
      const loaded = await importAvatarFile(file);
      this.modelInfo.set(loaded.info);
      this.message.set('creator.modelImported');
      loaded.dispose();
    } catch {
      this.message.set('creator.modelImportError');
    } finally {
      event.target.value = '';
    }
  }
  async exportModel(): Promise<void> {
    try {
      const root = createProceduralMascot({
        seed: this.recipe().seed,
        heightMeters: this.recipe().heightMeters,
        shoulderWidthMeters: this.recipe().shoulderWidthMeters,
        headScale: this.recipe().headScale,
      });
      let bytes: ArrayBuffer;
      try {
        bytes = await exportSceneToGlb(root);
      } finally {
        disposeProceduralMascot(root);
      }
      const url = URL.createObjectURL(new Blob([bytes], { type: 'model/gltf-binary' }));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${this.recipe().id}.glb`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      this.message.set('creator.modelExported');
    } catch {
      this.message.set('creator.modelExportError');
    }
  }
  ngOnDestroy(): void {
    this.modelInfo.set(undefined);
  }
  private commit(next: AvatarRecipe): void {
    this.history.commit(next);
    this.recipe.set(this.history.current());
  }
}

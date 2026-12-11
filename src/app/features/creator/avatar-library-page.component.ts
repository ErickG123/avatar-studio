import { Component, computed, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { AvatarLibraryStore } from '../../core/storage/avatar-library.store';
import { createDefaultRecipe } from '../../engines/avatar/avatar-recipes';
import type { AvatarRecipe } from '../../engines/avatar/avatar-recipe.model';

@Component({
  selector: 'af-avatar-library-page',
  imports: [TranslocoPipe],
  templateUrl: './avatar-library-page.component.html',
  styleUrl: './avatar-library-page.component.scss',
})
export class AvatarLibraryPageComponent {
  private readonly store = new AvatarLibraryStore();
  readonly recipes = signal<readonly AvatarRecipe[]>([]);
  readonly search = signal('');
  readonly page = signal(0);
  readonly pageSize = 8;
  readonly filtered = computed(() =>
    this.recipes().filter((recipe) =>
      recipe.name.toLocaleLowerCase().includes(this.search().toLocaleLowerCase()),
    ),
  );
  readonly visible = computed(() =>
    this.filtered().slice(this.page() * this.pageSize, (this.page() + 1) * this.pageSize),
  );
  readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.filtered().length / this.pageSize)),
  );
  readonly message = signal('');

  constructor() {
    void this.refresh();
  }
  async refresh(): Promise<void> {
    try {
      this.recipes.set(await this.store.list());
      this.message.set('');
    } catch {
      this.message.set('creator.storageError');
    }
  }
  updateSearch(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.search.set(event.target.value);
      this.page.set(0);
    }
  }
  nextPage(): void {
    this.page.update((page) => Math.min(this.pageCount() - 1, page + 1));
  }
  previousPage(): void {
    this.page.update((page) => Math.max(0, page - 1));
  }
  async duplicate(recipe: AvatarRecipe): Promise<void> {
    const copy = {
      ...recipe,
      id: globalThis.crypto?.randomUUID?.() ?? `copy-${Date.now()}`,
      name: `${recipe.name} copy`,
      updatedAt: new Date().toISOString(),
    };
    try {
      await this.store.save(copy);
      await this.refresh();
    } catch {
      this.message.set('creator.storageError');
    }
  }
  async remove(recipe: AvatarRecipe): Promise<void> {
    if (!window.confirm(`Delete “${recipe.name}”?`)) return;
    try {
      await this.store.remove(recipe.id);
      await this.refresh();
    } catch {
      this.message.set('creator.storageError');
    }
  }
  download(recipe: AvatarRecipe): void {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(recipe, null, 2)], { type: 'application/json' }),
    );
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${recipe.id}.avatarforge.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }
  async createStarter(): Promise<void> {
    try {
      await this.store.save(createDefaultRecipe());
      await this.refresh();
    } catch {
      this.message.set('creator.storageError');
    }
  }
}

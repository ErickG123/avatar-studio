import type { AvatarRecipe } from '../../engines/avatar/avatar-recipe.model';
import { parseRecipeJson } from '../../engines/avatar/avatar-recipes';

const DATABASE_NAME = 'avatarforge-local-library';
const STORE_NAME = 'recipes';

export class AvatarLibraryStore {
  private database: Promise<IDBDatabase> | undefined;

  async list(): Promise<AvatarRecipe[]> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll();
      request.onsuccess = () => {
        const values: unknown = request.result;
        if (!Array.isArray(values)) {
          reject(new TypeError('Stored avatar library data is malformed.'));
          return;
        }
        try {
          const recipes = values.map((value: unknown) => parseRecipeJson(JSON.stringify(value)));
          resolve(recipes.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
        } catch (error) {
          reject(error);
        }
      };
      request.onerror = () =>
        reject(request.error ?? new Error('Could not read local avatar library.'));
    });
  }

  async save(recipe: AvatarRecipe): Promise<void> {
    const validated = parseRecipeJson(JSON.stringify(recipe));
    const db = await this.open();
    return this.request(
      db.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).put(validated),
    );
  }

  async remove(id: string): Promise<void> {
    const db = await this.open();
    return this.request(db.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).delete(id));
  }

  private request(request: IDBRequest): Promise<void> {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve();
      request.onerror = () =>
        reject(request.error ?? new Error('Local avatar library operation failed.'));
    });
  }

  private open(): Promise<IDBDatabase> {
    if (typeof indexedDB === 'undefined')
      return Promise.reject(new Error('IndexedDB is unavailable in this browser.'));
    this.database ??= new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, 1);
      request.onupgradeneeded = () =>
        request.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () =>
        reject(request.error ?? new Error('Could not open the local avatar library.'));
      request.onblocked = () =>
        reject(new Error('Close other AvatarForge tabs to upgrade the local avatar library.'));
    });
    return this.database;
  }
}

import type { SceneRecipe } from '../../engines/scenes/scene-recipe.model';
import { parseSceneRecipe } from '../../engines/scenes/scene-recipes';

const DATABASE_NAME = 'avatarforge-scene-library';
const STORE_NAME = 'scenes';

export class SceneLibraryStore {
  private database: Promise<IDBDatabase> | undefined;

  async list(): Promise<SceneRecipe[]> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll();
      request.onsuccess = () => {
        try {
          const values: unknown = request.result;
          if (!Array.isArray(values)) throw new TypeError('Scene library data is malformed.');
          resolve(values.map((value: unknown) => parseSceneRecipe(value)));
        } catch (error) {
          reject(error);
        }
      };
      request.onerror = () =>
        reject(request.error ?? new Error('Could not read the scene library.'));
    });
  }

  async save(recipe: SceneRecipe): Promise<void> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const request = db
        .transaction(STORE_NAME, 'readwrite')
        .objectStore(STORE_NAME)
        .put(parseSceneRecipe(recipe));
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error ?? new Error('Could not save the scene.'));
    });
  }

  private open(): Promise<IDBDatabase> {
    if (typeof indexedDB === 'undefined')
      return Promise.reject(new Error('IndexedDB is unavailable.'));
    this.database ??= new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, 1);
      request.onupgradeneeded = () =>
        request.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () =>
        reject(request.error ?? new Error('Could not open the scene library.'));
      request.onblocked = () =>
        reject(new Error('Scene library upgrade is blocked by another tab.'));
    });
    return this.database;
  }
}

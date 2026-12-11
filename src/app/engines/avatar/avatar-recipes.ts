import type { AvatarRecipe, RecipeValidation } from './avatar-recipe.model';

const hexColor = /^#[0-9a-fA-F]{6}$/;
export const MAX_RECIPE_BYTES = 1_000_000;

export function createDefaultRecipe(
  id: string = globalThis.crypto?.randomUUID?.() ?? 'avatar-local-1',
  name: string = 'Corporate Tech Mascot',
): AvatarRecipe {
  return {
    schemaVersion: 1,
    id,
    name,
    preset: 'corporateTechMascot',
    seed: 20261211,
    heightMeters: 1.82,
    shoulderWidthMeters: 0.56,
    headScale: 1,
    skinTone: '#e6a987',
    hairColor: '#57301f',
    eyeColor: '#0878dd',
    armorColor: '#e7edf5',
    accentColor: '#0757c7',
    accessories: [],
    updatedAt: new Date().toISOString(),
  };
}

export function validateRecipe(value: unknown): RecipeValidation {
  const issues: string[] = [];
  if (!value || typeof value !== 'object' || Array.isArray(value))
    return { valid: false, issues: ['Recipe must be an object.'] };
  const record = value as Record<string, unknown>;
  if (record['schemaVersion'] !== 1) issues.push('Unsupported recipe schema version.');
  if (typeof record['id'] !== 'string' || !record['id'].trim())
    issues.push('Recipe id is required.');
  if (typeof record['name'] !== 'string' || !record['name'].trim() || record['name'].length > 100)
    issues.push('Recipe name must contain 1 to 100 characters.');
  if (record['preset'] !== 'corporateTechMascot' && record['preset'] !== 'stylizedHuman')
    issues.push('Unknown avatar preset.');
  for (const [key, min, max] of [
    ['seed', -2147483648, 2147483647],
    ['heightMeters', 1.3, 2.2],
    ['shoulderWidthMeters', 0.3, 0.9],
    ['headScale', 0.75, 1.3],
  ] as const) {
    const number = record[key];
    if (typeof number !== 'number' || !Number.isFinite(number) || number < min || number > max)
      issues.push(`${key} is outside its allowed range.`);
  }
  for (const key of ['skinTone', 'hairColor', 'eyeColor', 'armorColor', 'accentColor'])
    if (typeof record[key] !== 'string' || !hexColor.test(record[key]))
      issues.push(`${key} must be a six-digit hex color.`);
  if (
    !Array.isArray(record['accessories']) ||
    !record['accessories'].every((item) => typeof item === 'string')
  )
    issues.push('Accessories must be a list of strings.');
  if (typeof record['updatedAt'] !== 'string' || !Number.isFinite(Date.parse(record['updatedAt'])))
    issues.push('updatedAt must be an ISO date.');
  return { valid: issues.length === 0, issues };
}

export function parseRecipeJson(json: string): AvatarRecipe {
  if (new TextEncoder().encode(json).byteLength > MAX_RECIPE_BYTES)
    throw new RangeError('Recipe import exceeds the 1 MB limit.');
  let parsed: unknown;
  try {
    parsed = JSON.parse(json) as unknown;
  } catch {
    throw new SyntaxError('Recipe import is not valid JSON.');
  }
  const validation = validateRecipe(parsed);
  if (!validation.valid) throw new TypeError(validation.issues.join(' '));
  return parsed as AvatarRecipe;
}

export function serializeRecipe(recipe: AvatarRecipe): string {
  const validation = validateRecipe(recipe);
  if (!validation.valid) throw new TypeError(validation.issues.join(' '));
  return JSON.stringify(recipe, null, 2);
}

export class RecipeHistory {
  private entries: AvatarRecipe[];
  private cursor = 0;
  constructor(initial: AvatarRecipe) {
    this.entries = [initial];
  }
  current(): AvatarRecipe {
    return this.entries[this.cursor];
  }
  canUndo(): boolean {
    return this.cursor > 0;
  }
  canRedo(): boolean {
    return this.cursor < this.entries.length - 1;
  }
  commit(next: AvatarRecipe): AvatarRecipe {
    if (!validateRecipe(next).valid) throw new TypeError('Cannot commit an invalid recipe.');
    this.entries = [...this.entries.slice(0, this.cursor + 1), next];
    this.cursor = this.entries.length - 1;
    return this.current();
  }
  undo(): AvatarRecipe {
    if (this.canUndo()) this.cursor--;
    return this.current();
  }
  redo(): AvatarRecipe {
    if (this.canRedo()) this.cursor++;
    return this.current();
  }
}

import type { SceneRecipe } from './scene-recipe.model';

export function parseSceneRecipe(value: unknown): SceneRecipe {
  if (typeof value !== 'object' || value === null)
    throw new TypeError('Scene recipe must be an object.');
  const recipe = value as Partial<SceneRecipe>;
  if (
    recipe.schemaVersion !== 1 ||
    typeof recipe.id !== 'string' ||
    !recipe.id ||
    typeof recipe.name !== 'string' ||
    !recipe.name
  )
    throw new TypeError('Scene recipe identity or version is invalid.');
  if (!['studio', 'manga', 'corporate-future', 'custom'].includes(recipe.preset ?? ''))
    throw new TypeError('Scene preset is invalid.');
  if (!['front', 'side', 'back', 'threeQuarter'].includes(recipe.camera ?? ''))
    throw new TypeError('Scene camera preset is invalid.');
  if (!['bust', 'full-body'].includes(recipe.framing ?? ''))
    throw new TypeError('Scene framing is invalid.');
  if (!['solid', 'transparent', 'chroma'].includes(recipe.backgroundMode ?? ''))
    throw new TypeError('Scene background mode is invalid.');
  if (typeof recipe.backgroundColor !== 'string' || !/^#[\da-f]{6}$/i.test(recipe.backgroundColor))
    throw new TypeError('Scene color must be a six-digit hex value.');
  if (typeof recipe.updatedAt !== 'string' || !Number.isFinite(Date.parse(recipe.updatedAt)))
    throw new TypeError('Scene timestamp is invalid.');
  if (
    typeof recipe.effects !== 'object' ||
    recipe.effects === null ||
    typeof recipe.effects.aura !== 'boolean' ||
    typeof recipe.effects.particles !== 'boolean'
  )
    throw new TypeError('Scene effects are invalid.');
  return { ...recipe, effects: { ...recipe.effects } } as SceneRecipe;
}

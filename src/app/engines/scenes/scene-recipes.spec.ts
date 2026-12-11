import { describe, expect, it } from 'vitest';
import { parseSceneRecipe } from './scene-recipes';
import { SCENE_PRESETS } from './scene-recipe.model';

describe('scene recipes', () => {
  it('validates the built-in procedural scenes', () => {
    expect(SCENE_PRESETS.map(parseSceneRecipe)).toHaveLength(3);
  });
  it('rejects malformed colors and unknown scene modes', () => {
    expect(() => parseSceneRecipe({ ...SCENE_PRESETS[0], backgroundColor: 'red' })).toThrow();
    expect(() => parseSceneRecipe({ ...SCENE_PRESETS[0], backgroundMode: 'video' })).toThrow();
  });
});

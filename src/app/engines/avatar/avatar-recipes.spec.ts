import { describe, expect, it } from 'vitest';
import {
  createDefaultRecipe,
  parseRecipeJson,
  RecipeHistory,
  serializeRecipe,
  validateRecipe,
} from './avatar-recipes';

describe('versioned avatar recipes', () => {
  it('validates and round-trips recipe parameters as JSON', () => {
    const recipe = createDefaultRecipe('recipe-1', 'Mascot one');
    expect(validateRecipe(recipe).valid).toBe(true);
    expect(parseRecipeJson(serializeRecipe(recipe))).toEqual(recipe);
  });
  it('rejects malformed, oversized and out-of-range imports', () => {
    expect(() => parseRecipeJson('{')).toThrow(SyntaxError);
    expect(() => parseRecipeJson(' '.repeat(1_000_001))).toThrow(RangeError);
    expect(validateRecipe({ ...createDefaultRecipe(), heightMeters: 9 }).valid).toBe(false);
  });
  it('supports transactional undo and redo without retaining abandoned branches', () => {
    const history = new RecipeHistory(createDefaultRecipe('r1'));
    const edited = { ...history.current(), heightMeters: 1.9 };
    history.commit(edited);
    expect(history.undo().heightMeters).toBe(1.82);
    expect(history.redo().heightMeters).toBe(1.9);
    history.undo();
    history.commit({ ...history.current(), name: 'Branch' });
    expect(history.canRedo()).toBe(false);
  });
});

# SPEC-AF-08 — Avatar recipes, creator and local library

## Requirements

1. **AF08-01 Versioned recipe:** serialize schema version, stable ID/name/preset/seed, bounded proportions, colors, accessories and update timestamp; never serialize Three.js instances.
2. **AF08-02 Validation/import:** reject unsupported schemas, invalid dimensions/colors/types and JSON larger than 1 MB; round-trip valid recipe JSON.
3. **AF08-03 Edit history:** provide transactional undo/redo with abandoned branch truncation and reset.
4. **AF08-04 Local persistence:** store recipes in IndexedDB on the device, with create/list/update/duplicate/delete and readable storage failures.
5. **AF08-05 Creator controls:** expose bounded height/head/shoulder/seed and color/name recipe fields; import/export recipe JSON.
6. **AF08-06 Library:** search by name, paginate, duplicate, export and confirm before delete.
7. **AF08-07 Privacy/resources:** no backend, reference image distribution or thumbnail publication; editing must not reinitialize Three.js in unrelated shell routes.

## Contracts and errors

`AvatarRecipe` schema version 1 lives in `avatar-recipe.model.ts`. `validateRecipe`, `parseRecipeJson`, `serializeRecipe` and `RecipeHistory` are pure engine functions/classes. `AvatarLibraryStore` owns the IndexedDB database `avatarforge-local-library`, store `recipes`; malformed data and storage failures reject with explicit errors. Imports above 1 MB throw `RangeError`.

## Acceptance and limitations

- Unit tests cover validation, round-trip, size/schema bounds and history branching.
- E2E saves in the creator, reloads data by navigating to the library, searches and confirms result.
- The current editor persists recipe fields; only the mascot's original engine parameters (height/head/shoulders/seed) can describe generator settings. Color and alternate preset values currently do not change the dashboard Three.js preview.
- Thumbnail generation, material-aware renderer updates, filters, bulk operations and IndexedDB quota-specific UI remain pending.

## Non-goals

No remote account sync, cloud gallery, public asset uploads, or derived artwork from the private mascot reference.

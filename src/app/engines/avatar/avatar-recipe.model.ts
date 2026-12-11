export interface AvatarRecipe {
  readonly schemaVersion: 1;
  readonly id: string;
  readonly name: string;
  readonly preset: 'corporateTechMascot' | 'stylizedHuman';
  readonly seed: number;
  readonly heightMeters: number;
  readonly shoulderWidthMeters: number;
  readonly headScale: number;
  readonly skinTone: string;
  readonly hairColor: string;
  readonly eyeColor: string;
  readonly armorColor: string;
  readonly accentColor: string;
  readonly accessories: readonly string[];
  readonly updatedAt: string;
}

export interface RecipeValidation {
  readonly valid: boolean;
  readonly issues: readonly string[];
}

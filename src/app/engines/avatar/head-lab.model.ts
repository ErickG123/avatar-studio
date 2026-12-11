import { DEFAULT_MASCOT_PARAMETERS } from './procedural-mascot.model';
import type { MascotParameters } from './procedural-mascot.model';
import { DEFAULT_FACIAL_PROPORTIONS } from './facial-proportions.model';
import { validateFacialProportions } from './face-geometry-generator';
import type { LightingPreset } from '../rendering/lighting-presets.model';

export interface HeadLabSettings {
  readonly schemaVersion: 1;
  readonly avatar: MascotParameters;
  readonly lighting: LightingPreset;
}

export function parseHeadLabSettings(value: unknown): HeadLabSettings {
  if (!value || typeof value !== 'object') throw new TypeError('Settings must be an object.');
  const root = value as Record<string, unknown>;
  if (root['schemaVersion'] !== 1 || !root['avatar'] || typeof root['avatar'] !== 'object')
    throw new TypeError('Unsupported head settings document.');
  const source = root['avatar'] as Record<string, unknown>;
  const proportions = {
    ...DEFAULT_FACIAL_PROPORTIONS,
    ...(source['facialProportions'] as object | undefined),
  };
  const proportionIssues = validateFacialProportions(proportions);
  if (proportionIssues.length) throw new RangeError(proportionIssues.join(' '));
  const hair = { ...DEFAULT_MASCOT_PARAMETERS.hair, ...(source['hair'] as object | undefined) };
  const numericHair = [
    hair.hairVolume,
    hair.hairlineHeight,
    hair.hairSweepDirection,
    hair.fringeLength,
    hair.quiffHeight,
    hair.strandDensity,
    hair.strandThickness,
    hair.sideHairVolume,
    hair.backHairVolume,
    hair.randomSeed,
  ];
  if (!numericHair.every((item) => typeof item === 'number' && Number.isFinite(item)))
    throw new RangeError('Hair settings must contain finite numeric values.');
  if (
    typeof hair.hairColor !== 'string' ||
    !/^#[0-9a-f]{6}$/i.test(hair.hairColor) ||
    typeof hair.hairHighlightColor !== 'string' ||
    !/^#[0-9a-f]{6}$/i.test(hair.hairHighlightColor)
  )
    throw new TypeError('Hair colors must be hexadecimal RGB colors.');
  const avatar: MascotParameters = {
    ...DEFAULT_MASCOT_PARAMETERS,
    seed: finiteNumber(source['seed'], 'seed'),
    heightMeters: finiteNumber(source['heightMeters'], 'heightMeters'),
    shoulderWidthMeters: finiteNumber(source['shoulderWidthMeters'], 'shoulderWidthMeters'),
    headScale: finiteNumber(source['headScale'], 'headScale'),
    eyeScale: finiteNumber(source['eyeScale'], 'eyeScale'),
    hairVolume: finiteNumber(source['hairVolume'], 'hairVolume'),
    facialProportions: proportions,
    hair: { ...hair, hairStyle: hair.hairStyle === 'classicQuiff' ? 'classicQuiff' : 'sweptLocks' },
    chestCenter: source['chestCenter'] === 'circularCore' ? 'circularCore' : 'plate',
  };
  if (
    [
      avatar.heightMeters,
      avatar.shoulderWidthMeters,
      avatar.headScale,
      avatar.eyeScale,
      avatar.hairVolume,
    ].some((item) => item <= 0)
  )
    throw new RangeError('Avatar dimensions and scales must be positive.');
  const lighting = [
    'studio',
    'cinematic',
    'outdoor',
    'corporate',
    'neutralInspection',
    'chromaKey',
  ].includes(String(root['lighting']))
    ? (root['lighting'] as LightingPreset)
    : 'studio';
  return { schemaVersion: 1, avatar, lighting };
}

function finiteNumber(value: unknown, name: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value))
    throw new TypeError(`${name} must be finite.`);
  return value;
}

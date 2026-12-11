import { describe, expect, it } from 'vitest';
import { DEFAULT_MASCOT_PARAMETERS } from './procedural-mascot.model';
import { parseHeadLabSettings } from './head-lab.model';

describe('head lab configuration', () => {
  it('round trips typed facial, hair and lighting settings', () => {
    const settings = parseHeadLabSettings({
      schemaVersion: 1,
      avatar: {
        ...DEFAULT_MASCOT_PARAMETERS,
        hair: { ...DEFAULT_MASCOT_PARAMETERS.hair, hairStyle: 'classicQuiff' },
      },
      lighting: 'neutralInspection',
    });
    expect(settings.avatar.hair.hairStyle).toBe('classicQuiff');
    expect(settings.lighting).toBe('neutralInspection');
  });

  it('rejects invalid versions, non-finite proportions and malformed colors', () => {
    expect(() =>
      parseHeadLabSettings({ schemaVersion: 2, avatar: DEFAULT_MASCOT_PARAMETERS }),
    ).toThrow(TypeError);
    expect(() =>
      parseHeadLabSettings({
        schemaVersion: 1,
        avatar: {
          ...DEFAULT_MASCOT_PARAMETERS,
          facialProportions: {
            ...DEFAULT_MASCOT_PARAMETERS.facialProportions,
            eyeSpacing: Number.NaN,
          },
        },
      }),
    ).toThrow(RangeError);
    expect(() =>
      parseHeadLabSettings({
        schemaVersion: 1,
        avatar: {
          ...DEFAULT_MASCOT_PARAMETERS,
          hair: { ...DEFAULT_MASCOT_PARAMETERS.hair, hairColor: 'brown' },
        },
      }),
    ).toThrow(TypeError);
  });
});

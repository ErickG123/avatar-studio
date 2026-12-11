import { describe, expect, it } from 'vitest';
import { DEFAULT_FACIAL_PROPORTIONS } from './facial-proportions.model';
import {
  createFaceGeometry,
  hasFiniteFaceGeometry,
  validateFacialProportions,
} from './face-geometry-generator';

describe('parametric face geometry', () => {
  it('builds finite continuous positions and normalized normals', () => {
    const geometry = createFaceGeometry(DEFAULT_FACIAL_PROPORTIONS);
    expect(geometry.index?.count).toBeGreaterThan(1000);
    expect(hasFiniteFaceGeometry(geometry)).toBe(true);
    geometry.dispose();
  });

  it('rejects invalid anatomy settings before allocating geometry', () => {
    expect(
      validateFacialProportions({ ...DEFAULT_FACIAL_PROPORTIONS, headWidth: Number.NaN }),
    ).toContain('Facial proportions must be finite.');
    expect(() => createFaceGeometry({ ...DEFAULT_FACIAL_PROPORTIONS, eyeSize: 2 })).toThrow(
      RangeError,
    );
  });
});

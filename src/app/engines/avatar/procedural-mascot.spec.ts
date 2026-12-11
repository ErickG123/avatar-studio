import { describe, expect, it } from 'vitest';
import { Mesh } from 'three';
import { createProceduralMascot } from './procedural-mascot';

describe('procedural corporate tech mascot', () => {
  it('builds a deterministic full-body modular character with both hands and boots', () => {
    const first = createProceduralMascot({ seed: 71 });
    const second = createProceduralMascot({ seed: 71 });
    const names = (root: typeof first): string[] => {
      const values: string[] = [];
      root.traverse((node) => {
        if (node instanceof Mesh) values.push(node.name);
      });
      return values;
    };
    expect(names(first)).toEqual(names(second));
    expect(first.name).toBe('Corporate Tech Mascot v2');
    expect(names(first).some((name) => name === 'Leg -1 | boot')).toBe(true);
    expect(names(first).some((name) => name === 'Leg 1 | boot')).toBe(true);
    expect(names(first).some((name) => name === 'Hand -1 | glove palm')).toBe(true);
    expect(names(first).some((name) => name === 'Torso | back shell')).toBe(true);
    expect(first.userData['seed']).toBe(71);
  });

  it('rejects invalid dimensions and scales height in meters', () => {
    expect(() => createProceduralMascot({ heightMeters: Number.NaN })).toThrow(RangeError);
    expect(createProceduralMascot({ heightMeters: 2 }).scale.x).toBeCloseTo(2 / 1.82);
  });

  it('exposes separate presentation-ready modules and validated face/hair parameters', () => {
    const avatar = createProceduralMascot({ eyeScale: 1.12, hairVolume: 1.08 });
    const modules = new Set<string>();
    avatar.traverse((node) => modules.add(node.name));
    expect(modules.has('Head module')).toBe(true);
    expect(modules.has('Torso module')).toBe(true);
    expect(modules.has('Arms module')).toBe(true);
    expect(modules.has('Legs module')).toBe(true);
    expect(() => createProceduralMascot({ eyeScale: 0 })).toThrow(RangeError);
    expect(() => createProceduralMascot({ hairVolume: Number.POSITIVE_INFINITY })).toThrow(
      RangeError,
    );
  });
});

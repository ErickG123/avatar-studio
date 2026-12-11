import { describe, expect, it } from 'vitest';
import { resolveVisionAssetUrl } from './asset-url';

describe('resolveVisionAssetUrl', () => {
  it('resolves files against the application base URI under a subdirectory', () => {
    expect(
      resolveVisionAssetUrl('https://studio.example/avatarforge-studio/', 'hand_landmarker.task')
        .href,
    ).toBe('https://studio.example/avatarforge-studio/assets/vision/hand_landmarker.task');
  });

  it('rejects unmanifested asset names', () => {
    expect(() => resolveVisionAssetUrl('https://studio.example/', '../private.png')).toThrow(
      'Unknown vision asset',
    );
  });
});

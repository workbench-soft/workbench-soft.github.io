import { describe, expect, it } from 'vitest';
import { pixelRatioForTier, qualityProfile, qualityTier, type RenderTier } from './scene-quality.ts';

describe('3D rendering quality policy', () => {
  it('chooses a conservative automatic tier without device hints', () => {
    expect(qualityTier('auto')).toBe('medium');
    expect(qualityTier('auto', { cores: 2, memory: 16 })).toBe('low');
    expect(qualityTier('auto', { cores: 12, memory: 2 })).toBe('low');
    expect(qualityTier('auto', { cores: 8, memory: 8 })).toBe('high');
    for (const tier of ['low', 'medium', 'high'] as const)
      expect(qualityTier(tier, { cores: 1, memory: 1 })).toBe(tier);
  });

  it('bounds raster pixels across mobile, desktop and extremely large windows', () => {
    for (const tier of ['low', 'medium', 'high'] as RenderTier[]) {
      const profile = qualityProfile(tier);
      for (const [width, height, dpr] of [
        [390, 844, 3],
        [1280, 800, 2],
        [3840, 2160, 4],
        [20000, 10000, 3],
        [0, 0, 0],
      ]) {
        const ratio = pixelRatioForTier(tier, width, height, dpr);
        expect(Number.isFinite(ratio) && ratio > 0).toBe(true);
        expect(ratio).toBeLessThanOrEqual(profile.maxDpr);
        expect(Math.max(1, width) * Math.max(1, height) * ratio * ratio).toBeLessThanOrEqual(
          profile.pixelBudget + 1e-6,
        );
      }
    }
  });

  it('spends fewer vertices and fewer pixels in lower tiers', () => {
    expect(qualityProfile('low').sphereWidth).toBeLessThan(qualityProfile('high').sphereWidth);
    expect(qualityProfile('medium').radial).toBeLessThan(qualityProfile('high').radial);
    expect(pixelRatioForTier('low', 1280, 800, 3)).toBeLessThan(pixelRatioForTier('high', 1280, 800, 3));
  });
});

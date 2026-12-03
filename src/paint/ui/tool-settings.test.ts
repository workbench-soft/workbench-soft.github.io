import { describe, expect, it } from 'vitest';
import { normalizeRange, rangeSettings } from '../../../public/paint/modules/tool-settings.js';

describe('Paint tool settings', () => {
  it('restores missing or corrupt saved settings and clamps valid numeric input', () => {
    const feather = rangeSettings.find((setting) => setting.id === 'brushFeather')!;
    expect(normalizeRange(feather, null)).toBe(0);
    expect(normalizeRange(feather, '')).toBe(0);
    expect(normalizeRange(feather, 'invalid')).toBe(0);
    expect(normalizeRange(feather, '25')).toBe(25);
    expect(normalizeRange(feather, '-10')).toBe(0);
    expect(normalizeRange(feather, '200')).toBe(100);
  });
});

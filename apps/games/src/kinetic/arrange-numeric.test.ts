import { describe, expect, it } from 'vitest';
import { parseRotationInput } from './arrange-numeric.ts';

describe('Locale-aware bounded rotation input', () => {
  it.each([
    ['en-US', '12.5'],
    ['de-DE', '12,5'],
    ['ru-RU', '12,5'],
    ['ar-EG', '١٢٫٥'],
  ])('accepts finite decimal angles for %s', (locale, text) => {
    expect(parseRotationInput(text, locale)).toEqual({ degrees: 12.5, angle: (12.5 * Math.PI) / 180, clamped: false });
  });
  it('clamps a complete requested angle and never admits NaN or ambiguous grouping', () => {
    expect(parseRotationInput('900', 'en-US')).toEqual({ degrees: 360, angle: Math.PI * 2, clamped: true });
    expect(parseRotationInput('−900', 'ru-RU')).toEqual({ degrees: -360, angle: -Math.PI * 2, clamped: true });
    for (const text of ['', ' ', 'NaN', 'Infinity', '1e999', '1,000.5', '1 5', '0x10', '1.2.3', '3'.repeat(65)])
      expect(parseRotationInput(text, 'en-US')).toBeUndefined();
    expect(parseRotationInput('1.000,5', 'de-DE')).toBeUndefined();
    expect(parseRotationInput('2', 'not a locale')).toBeUndefined();
  });
});

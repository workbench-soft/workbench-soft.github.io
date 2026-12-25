import { describe, expect, it } from 'vitest';
import { correctionCopy, correctionLocales } from './color-correction-copy';

describe('color correction labels', () => {
  it('provides complete labels in every supported language and resolves regional locale tags', () => {
    const keys = Object.keys(correctionLocales.en);
    expect(Object.keys(correctionLocales)).toHaveLength(9);
    for (const locale of Object.values(correctionLocales)) {
      expect(Object.keys(locale)).toEqual(keys);
      expect(Object.values(locale).every((value) => value.trim())).toBe(true);
    }
    expect(correctionCopy('ru-RU').title).toBe('Цветокоррекция');
    expect(correctionCopy('no-NO')).toBe(correctionLocales.nb);
    expect(correctionCopy('xx')).toBe(correctionLocales.en);
  });
});

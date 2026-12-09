import { describe, expect, it } from 'vitest';
import { KINETIC_LANGS } from './i18n/lang.ts';
import { chapterCopy } from './chapter-copy.ts';
import { difficultyRange, mapCopy } from './map-copy.ts';
import { landingCopy } from './landing-copy.ts';
import { resultCopy } from './result-copy.ts';

describe('W11 product-flow copy', () => {
  it('names every chapter in each language', () => {
    for (const lang of KINETIC_LANGS)
      for (let id = 1; id <= 10; id++) expect(chapterCopy(id, lang).title, lang + id).not.toBe('');
    expect(chapterCopy(1, 'en').title).toBe('Gravity School');
    expect(chapterCopy(11, 'en').title).toBe('');
  });

  it('follows the language and keeps landing steps and difficulty names complete', () => {
    expect(mapCopy('de-AT').continue).toBe('Weiterspielen');
    expect(mapCopy('nn-NO').lang).toBe('nb');
    for (const lang of KINETIC_LANGS) {
      expect(landingCopy(lang).how).toHaveLength(3);
      expect(mapCopy(lang).levels).toHaveLength(5);
      expect(resultCopy(lang).stars).toContain('{count}');
    }
  });

  it('collapses a range of one difficulty', () => {
    const t = mapCopy('en');
    expect(difficultyRange(t, 'Foundation', 'Foundation')).toBe('Foundation');
    expect(difficultyRange(t, 'Foundation', 'Master')).toBe('Foundation to Master');
  });
});

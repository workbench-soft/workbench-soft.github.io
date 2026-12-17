import { expect, it } from 'vitest';
import { correctionLocales } from './color-correction-copy';
import { liquifyCopy, liquifyLocales } from './liquify-copy';

it('translates every Liquify string in each language Paint ships', () => {
  expect(Object.keys(liquifyLocales)).toEqual(Object.keys(correctionLocales));
  const { en, ...translated } = liquifyLocales;
  for (const copy of Object.values(translated)) {
    expect(Object.keys(copy)).toEqual(Object.keys(en));
    for (const key of ['title', 'description', 'keys', 'painting', 'failed'] as const) {
      expect(copy[key].trim()).not.toBe('');
      expect(copy[key]).not.toBe(en[key]);
    }
  }
});

it('picks the language from a browser locale and falls back to English', () => {
  expect(liquifyCopy('de-AT')).toBe(liquifyLocales.de);
  expect(liquifyCopy('no')).toBe(liquifyLocales.nb);
  expect(liquifyCopy('pt-BR')).toBe(liquifyLocales.en);
});

import { describe, expect, it } from 'vitest';
import { AUTHORED } from './machine-authored.ts';
import { LANGS } from './langs.ts';
import { BLOWN_DELAY_TEXT, REPELLED_PLATE_TEXT } from './machine-w04-mission-copy-combined.ts';
import { MAGNETIC_TRIP_TEXT, STRONG_SUPPLY_TEXT } from './machine-w04-mission-copy-fields.ts';
import { CLOCK_WHEEL_TEXT, SWITCHED_LAUNCH_TEXT } from './machine-w04-mission-copy-training.ts';

const TEXTS = [
  CLOCK_WHEEL_TEXT,
  SWITCHED_LAUNCH_TEXT,
  STRONG_SUPPLY_TEXT,
  MAGNETIC_TRIP_TEXT,
  REPELLED_PLATE_TEXT,
  BLOWN_DELAY_TEXT,
];
const numbers = (text: string) => text.match(/\d+(?:[.,]\d+)?/g)?.map((n) => n.replace(',', '.')) ?? [];

describe('W04 family mission text', () => {
  it('ships every mission in all 9 languages with the English numbers', () => {
    for (const text of TEXTS)
      for (const lang of LANGS) {
        expect(text[lang]).toHaveLength(3);
        for (const [index, value] of text[lang].entries()) {
          expect(value.trim()).not.toBe('');
          expect(lang === 'en' || value !== text.en[index]).toBe(true);
          expect(numbers(value).toSorted()).toEqual(numbers(text.en[index]).toSorted());
        }
      }
  });

  it('uses the English text as the authored mission data', () => {
    const titles = new Set(AUTHORED.map(({ level }) => level.title));
    for (const text of TEXTS) expect(titles.has(text.en[0])).toBe(true);
  });
});

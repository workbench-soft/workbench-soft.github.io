import { expect, it } from 'vitest';
import { KINETIC_LANGS } from './i18n/lang.ts';
import { modeCopy } from './mode-copy.ts';

it('ships every mode string and notice in all languages', () => {
  for (const lang of KINETIC_LANGS) expect(Object.values(modeCopy(lang)).every((v) => v.length > 0)).toBe(true);
});

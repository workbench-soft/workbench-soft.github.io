import { expect, it } from 'vitest';
import { pickLang } from './index.ts';

it('picks the language from the query, then the browser', () => {
  expect(pickLang('ru', 'de')).toBe('ru');
  expect(pickLang(null, 'fr-CA,fr;q=0.9')).toBe('fr');
  expect(pickLang(null, 'no')).toBe('nb');
  expect(pickLang('xx', 'pt')).toBe('en');
});

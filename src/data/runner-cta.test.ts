import { expect, it } from 'vitest';
import { locales } from '../i18n/locales';
import { runnerText } from './runner-cta';

it('provides complete runner onboarding text in every language', () => {
  expect(Object.keys(runnerText).toSorted()).toEqual([...locales].toSorted());
  for (const lang of locales) {
    expect(Object.keys(runnerText[lang]).toSorted()).toEqual(
      ['title', 'detail', 'restriction', 'link'].toSorted(),
    );
    expect(Object.values(runnerText[lang]).every((value) => value.trim().length > 0)).toBe(true);
  }
});

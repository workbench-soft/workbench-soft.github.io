import { expect, it } from 'vitest';
import { locales } from '../../i18n/locales';
import { runnerLocales } from './index';

it('translates the complete runner guide in all nine languages', () => {
  expect(Object.keys(runnerLocales).toSorted()).toEqual([...locales].toSorted());
  for (const lang of locales) {
    const t = runnerLocales[lang];
    expect(Object.keys(t).toSorted()).toEqual(Object.keys(runnerLocales.en).toSorted());
    expect(t.steps).toHaveLength(3);
    expect(t.terminal).toHaveLength(2);
    expect(t.hardware).toHaveLength(2);
    expect(t.copy).toHaveLength(5);
    expect(t.health).toHaveLength(6);
    expect(t.notes).toHaveLength(2);
    expect(t.faq).toHaveLength(4);
    expect(t.owner).toHaveLength(2);
    expect(t.footer).toHaveLength(2);
    expect([t.member, t.title, t.intro, ...t.health].every((text) => text.trim())).toBe(true);
  }
});

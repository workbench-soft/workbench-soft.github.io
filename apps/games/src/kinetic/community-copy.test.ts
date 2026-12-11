import { describe, expect, it } from 'vitest';
import { REPORT_REASONS } from '../shared/machine-community-rules.ts';
import { communityBrowserCopy } from './community-browser-copy.ts';
import { communityModerationCopy } from './community-moderation-copy.ts';
import { countText } from './i18n/count-text.ts';
import { KINETIC_LANGS } from './i18n/lang.ts';

describe('community copy', () => {
  it('labels every report reason code in every language', () => {
    for (const lang of KINETIC_LANGS) {
      const { reasons } = communityBrowserCopy(lang);
      expect([lang, ...Object.keys(reasons).toSorted()]).toEqual([lang, ...[...REPORT_REASONS].toSorted()]);
    }
  });

  it('picks Russian plural forms for counts', () => {
    const t = communityBrowserCopy('ru');
    expect(countText('ru', t.shown, 1, { shown: 1 })).toBe('1 из 1 миссии');
    expect(countText('ru', t.shown, 5, { shown: 2 })).toBe('2 из 5 миссий');
    const m = communityModerationCopy('ru');
    expect(countText('ru', m.reports, 3)).toBe('3 жалобы');
    expect(countText('ru', m.awaiting, 11)).toBe('11 миссий ждут проверки');
  });

  it('keeps English counts natural', () => {
    const t = communityBrowserCopy('en');
    expect(countText('en', t.meta, 1, { seconds: 5 })).toBe('1 part · 5s time limit');
    expect(countText('en', t.shown, 4, { shown: 3 })).toBe('3 of 4 missions');
  });
});

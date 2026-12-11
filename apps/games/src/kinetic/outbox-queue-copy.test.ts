import { describe, expect, it } from 'vitest';
import { outboxQueueCopy } from './outbox-queue-copy.ts';
import { countText } from './i18n/count-text.ts';
import { KINETIC_LANGS } from './i18n/lang.ts';

describe('Kinetic outbox queue copy', () => {
  it.each(KINETIC_LANGS)('explains queued, full, ambiguous and dependent edits in %s', (lang) => {
    const copy = outboxQueueCopy(lang);
    expect(copy.lang).toBe(lang);
    expect(countText(lang, copy.queued, 3)).toContain('3');
    for (const text of [copy.full, copy.ambiguous, copy.dependent]) expect(text.trim()).not.toBe('');
  });

  it.each(KINETIC_LANGS.filter((lang) => lang !== 'en'))('translates the draft explanation in %s', (lang) => {
    expect(outboxQueueCopy(lang).ambiguous).not.toBe(outboxQueueCopy('en').ambiguous);
  });

  it('uses Russian plural forms', () => {
    const copy = outboxQueueCopy('ru');
    expect([1, 3, 5].map((n) => countText('ru', copy.queued, n))).toEqual([
      '1 правка ждёт отправки.',
      '3 правки ждут отправки.',
      '5 правок ждут отправки.',
    ]);
  });
});

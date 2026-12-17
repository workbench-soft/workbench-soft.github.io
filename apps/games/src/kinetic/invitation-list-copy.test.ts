import { expect, it } from 'vitest';
import { KINETIC_LANGS as KINETIC_LANGUAGES } from './i18n/lang.ts';
import { invitationListCopy } from './invitation-list-copy.ts';

it('ships every invitation list label in all nine languages', () => {
  const english = invitationListCopy('en');
  const keys = [
    'refresh',
    'empty',
    'editor',
    'viewer',
    'expires',
    'cancel',
    'confirm',
    'keep',
    'cancelled',
    'failed',
  ] as const;
  const missing = KINETIC_LANGUAGES.flatMap((lang) =>
    keys.filter((key) => !invitationListCopy(lang)[key]).map((key) => lang + '.' + key),
  );
  const same = KINETIC_LANGUAGES.filter((lang) => lang !== 'en').flatMap((lang) =>
    keys.filter((key) => invitationListCopy(lang)[key] === english[key]).map((key) => lang + '.' + key),
  );
  expect(missing).toEqual([]);
  expect(same).toEqual(['es.editor']);
  expect(KINETIC_LANGUAGES.map((lang) => invitationListCopy(lang).lang)).toEqual([...KINETIC_LANGUAGES]);
});

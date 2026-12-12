import { describe, expect, it } from 'vitest';
import { KINETIC_LANGUAGES } from './copy-locale.ts';
import { profileSyncCopy } from './profile-sync-copy.ts';

describe('Guest profile progress sync copy', () => {
  it('ships every label in all nine languages', () => {
    const english = profileSyncCopy('en');
    const keys = ['note', 'action', 'syncing', 'synced', 'tooLarge', 'failed', 'session'] as const;
    const missing = KINETIC_LANGUAGES.flatMap((lang) =>
      keys.filter((key) => !profileSyncCopy(lang)[key]).map((key) => lang + '.' + key),
    );
    const same = KINETIC_LANGUAGES.filter((lang) => lang !== 'en').flatMap((lang) =>
      keys.filter((key) => profileSyncCopy(lang)[key] === english[key]).map((key) => lang + '.' + key),
    );
    expect(missing).toEqual([]);
    expect(same).toEqual([]);
    expect(KINETIC_LANGUAGES.map((lang) => profileSyncCopy(lang).lang)).toEqual([...KINETIC_LANGUAGES]);
    expect(KINETIC_LANGUAGES.filter((lang) => !profileSyncCopy(lang).syncedCount(7).includes('7'))).toEqual([]);
  });
});

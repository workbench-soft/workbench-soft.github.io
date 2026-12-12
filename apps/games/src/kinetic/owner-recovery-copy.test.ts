import { describe, expect, it } from 'vitest';
import { KINETIC_LANGUAGES } from './copy-locale.ts';
import { ownerRecoveryCopy } from './owner-recovery-copy.ts';

describe('Guest profile owner recovery copy', () => {
  it('ships every label in all nine languages', () => {
    const english = ownerRecoveryCopy('en');
    const keys = [
      'action',
      'explain',
      'confirm',
      'cancel',
      'working',
      'recovered',
      'member',
      'notLinked',
      'unavailable',
    ] as const;
    const missing = KINETIC_LANGUAGES.flatMap((lang) =>
      keys.filter((key) => !ownerRecoveryCopy(lang)[key]).map((key) => lang + '.' + key),
    );
    const same = KINETIC_LANGUAGES.filter((lang) => lang !== 'en').flatMap((lang) =>
      keys.filter((key) => ownerRecoveryCopy(lang)[key] === english[key]).map((key) => lang + '.' + key),
    );
    expect(missing).toEqual([]);
    expect(same).toEqual([]);
    expect(KINETIC_LANGUAGES.map((lang) => ownerRecoveryCopy(lang).lang)).toEqual([...KINETIC_LANGUAGES]);
    expect(ownerRecoveryCopy('no-NO').lang).toBe('nb');
    expect(ownerRecoveryCopy('pt-BR').lang).toBe('en');
  });
});

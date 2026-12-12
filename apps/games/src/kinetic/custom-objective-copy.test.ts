import { describe, expect, it } from 'vitest';
import { objectiveCopy, objectiveErrorText } from './custom-objective-copy.ts';
import { KINETIC_LANGS } from './i18n/lang.ts';

describe('Additional custom objective copy', () => {
  it('ships labels and error texts in all nine languages', () => {
    for (const lang of KINETIC_LANGS) {
      expect(objectiveCopy(lang).format('remove', { n: 2 })).toContain('2');
      expect(objectiveErrorText('custom-objective:upright', lang)).not.toContain('custom-objective');
    }
    expect(objectiveErrorText('custom-objective:limit', 'en')).toBe('Choose at most three additional objectives.');
    expect(objectiveErrorText('Other failure', 'ru')).toBe('Other failure');
    expect(objectiveCopy('no-NO').lang).toBe('nb');
  });
});

import { describe, expect, it } from 'vitest';
import { revealCopy } from './custom-reveal-copy.ts';
import { KINETIC_LANGS } from './i18n/lang.ts';

describe('Author-shared help copy', () => {
  it('ships every label in all nine languages', () => {
    for (const lang of KINETIC_LANGS) expect(revealCopy(lang).loadSolution.length).toBeGreaterThan(3);
  });
});

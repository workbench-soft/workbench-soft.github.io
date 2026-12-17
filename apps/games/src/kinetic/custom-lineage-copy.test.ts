import { describe, expect, it } from 'vitest';
import { lineageCopy } from './custom-lineage-copy.ts';
import { KINETIC_LANGS } from './i18n/lang.ts';

describe('Revision lineage copy', () => {
  it('ships the version text in all nine languages', () => {
    for (const lang of KINETIC_LANGS) expect(lineageCopy(lang).format('previous', { id: 'x' })).toContain('x');
  });
});

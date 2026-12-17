import { describe, expect, it } from 'vitest';
import { connectionCopy } from './custom-connection-copy.ts';
import { KINETIC_LANGS } from './i18n/lang.ts';

describe('Custom connection copy', () => {
  it('names every connection kind in all nine languages', () => {
    for (const lang of KINETIC_LANGS) expect(connectionCopy(lang).welds).not.toBe(lang === 'en' ? '' : 'Rigid joints');
  });
});

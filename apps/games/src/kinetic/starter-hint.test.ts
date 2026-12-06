import { describe, expect, it } from 'vitest';
import { sampleFromHash } from './starter-hint.ts';
import { starterHintCopy } from './starter-hint-copy.ts';

describe('starter guidance', () => {
  it('accepts only known one-time starter routes', () => {
    expect(sampleFromHash('#sample-gravity')).toBe('gravity');
    expect(sampleFromHash('#sample-chain')).toBe('chain');
    expect(sampleFromHash('#sample-circuit')).toBe('circuit');
    expect(sampleFromHash('#sample-blank')).toBe('blank');
    expect(sampleFromHash('#learn')).toBeUndefined();
    expect(sampleFromHash('#sample-private-token')).toBeUndefined();
  });
  it('offers a meaningful next step in nine languages', () => {
    for (const locale of ['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb']) {
      const copy = starterHintCopy(locale);
      expect(copy.run.length).toBeGreaterThan(0);
      expect(copy.blankTip.length).toBeGreaterThan(0);
    }
  });
});

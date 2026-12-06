import { describe, expect, it } from 'vitest';
import { sampleFromHash } from './starter-hint.ts';
import { starterHintCopy } from './starter-hint-copy.ts';
import { starterHintModel } from './starter-hint-model.ts';
import { libraryEntryCopy } from './library-entry-copy.ts';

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
      expect(libraryEntryCopy(locale).addParts.length).toBeGreaterThan(0);
    }
  });
});

describe('Starter action readiness', () => {
  it('keeps guidance visible and Run unavailable until the real transport accepts it', () => {
    expect(starterHintModel('gravity', { phase: 'edit', play: false, blockedReason: 'Saving' }, '')).toEqual({
      blank: false,
      ready: false,
      reason: 'Saving',
      finished: false,
    });
    expect(starterHintModel('gravity', { phase: 'edit', play: true }, '')).toMatchObject({
      ready: true,
      finished: false,
    });
    expect(starterHintModel('gravity', { phase: 'running', play: false }, '')).toMatchObject({
      finished: true,
    });
  });

  it('uses edit readiness for the blank workshop independently of Run', () => {
    const transport = { phase: 'edit', play: false } as const;
    expect(starterHintModel('blank', transport, 'Opening storage')).toMatchObject({
      blank: true,
      ready: false,
      reason: 'Opening storage',
    });
    expect(starterHintModel('blank', transport, '')).toMatchObject({
      ready: true,
      finished: false,
    });
  });
});

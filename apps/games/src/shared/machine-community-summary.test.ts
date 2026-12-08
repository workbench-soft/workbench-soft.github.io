import { describe, expect, it } from 'vitest';
import { communityText, decodeCommunitySummary } from './machine-community-summary.ts';

const summary = {
  listingId: 'a'.repeat(64),
  revisionId: 'b'.repeat(64),
  title: 'Build a bridge',
  description: 'Deliver the ball.',
  budget: 2,
  maxTicks: 900,
  kinds: ['ball', 'beam'],
};

describe('Public mission summary admission', () => {
  it('accepts canonical plain text and rejects hidden formatting, markup and contact information', () => {
    expect(communityText('  Build a bridge  ', 80)).toBe('Build a bridge');
    expect(communityText('Мост', 80)).toBe('Мост');
    for (const text of ['<img>', 'hello\u202e', 'https://example.com', 'me@example.com'])
      expect(() => communityText(text, 80)).toThrow(/Public mission text|Remove links/);
  });

  it('rejects malformed, oversized or secret-bearing summaries', () => {
    expect(decodeCommunitySummary(summary)).toEqual(summary);
    expect(decodeCommunitySummary({ ...summary, maxTicks: 300 }).maxTicks).toBe(300);
    for (const changed of [
      { ...summary, ownerId: 'secret' },
      { ...summary, title: 'x'.repeat(81) },
      { ...summary, kinds: ['beam', 'beam'] },
      { ...summary, kinds: ['unknown'] },
      { ...summary, budget: 0 },
      { ...summary, maxTicks: 901 },
      { ...summary, maxTicks: 61 },
      { ...summary, listingId: 'not-valid' },
    ])
      expect(() => decodeCommunitySummary(changed)).toThrow(
        /Invalid community mission summary|Enter valid mission text/,
      );
  });
});

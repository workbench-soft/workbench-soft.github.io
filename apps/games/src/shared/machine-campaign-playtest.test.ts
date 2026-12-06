import { describe, expect, it } from 'vitest';
import { campaignPlaytestReport } from './machine-campaign-playtest.ts';
import { CURATED_CAMPAIGN } from './machine-curated-campaign.ts';

const sample = () => ({
  schemaVersion: 1,
  releaseSha: 'a'.repeat(40),
  participant: 'test-fixture',
  unfamiliarWithImplementation: true,
  chapter: CURATED_CAMPAIGN[0].chapter,
  observations: [
    {
      missionId: CURATED_CAMPAIGN[0].id,
      attempts: 2,
      highestHint: 0,
      completed: true,
      assisted: false,
      elapsedSeconds: 90,
    },
  ],
});

describe('C02 independent human playtest evidence', () => {
  it('keeps absent evidence incomplete and cannot multiply one participant into five', () => {
    expect(campaignPlaytestReport([]).ready).toBe(false);
    expect(campaignPlaytestReport([sample()]).ready).toBe(false);
    expect(() => campaignPlaytestReport([sample(), sample()])).toThrow('Duplicate participant');
    expect(() => campaignPlaytestReport([{ ...sample(), unfamiliarWithImplementation: false }])).toThrow(
      'Invalid playtest',
    );
    expect(() =>
      campaignPlaytestReport([sample(), { ...sample(), participant: 'second', releaseSha: 'b'.repeat(40) }]),
    ).toThrow('different releases');
  });

  it('includes abandonments and assistance in the denominator and retains actionable dropout notes', () => {
    const failed = sample();
    failed.participant = 'abandoned';
    failed.observations = [
      {
        ...failed.observations[0],
        completed: false,
        highestHint: 2,
        abandonedAt: 'Cannot understand the receiving direction',
      } as (typeof failed.observations)[0],
    ];
    const helped = sample();
    helped.participant = 'helped';
    helped.observations[0].assisted = true;
    const chapter = campaignPlaytestReport([sample(), failed, helped]).chapters.find(
      (row) => row.id === sample().chapter,
    )!;
    expect(chapter.completionRate).toBe(2 / 3);
    expect(chapter.unaidedCompletionRate).toBe(1 / 3);
    expect(chapter.medianAttempts).toBe(2);
    expect(chapter.hintsUsed).toBe(1);
    expect(chapter.abandonment[0].at).toContain('receiving direction');
    expect(chapter.ready).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { FIRST_CAMPAIGN, CAMPAIGN_COUNT } from './machine-campaign.ts';
import { REMIX_START, REMIX_COUNT } from './machine-remix.ts';
import { POWER_START, POWER_COUNT } from './machine-power-remix.ts';
import { auditGeneratedReferences, GENERATED_AUDIT_LIMIT } from './machine-generated-audit.ts';

describe('W02 bounded generated reference audit', () => {
  it('rejects invalid inputs and keeps unsolved references reproducible', async () => {
    await expect(auditGeneratedReferences([])).rejects.toThrow('size');
    await expect(auditGeneratedReferences([FIRST_CAMPAIGN, FIRST_CAMPAIGN])).rejects.toThrow('seeds');
    await expect(auditGeneratedReferences([-2])).rejects.toThrow('seeds');
    await expect(
      auditGeneratedReferences(Array.from({ length: GENERATED_AUDIT_LIMIT + 1 }, (_, i) => FIRST_CAMPAIGN + i)),
    ).rejects.toThrow('size');
    await expect(auditGeneratedReferences([FIRST_CAMPAIGN], 901)).rejects.toThrow('budget');
    const audit = await auditGeneratedReferences([FIRST_CAMPAIGN], 1);
    expect(audit.verified).toBe(0);
    expect(audit.results[0]).toMatchObject({
      seed: FIRST_CAMPAIGN,
      status: 'unsolved',
      result: { won: false, counterexample: { tick: 1 } },
    });
  });

  const windows = [
    ['gravity', FIRST_CAMPAIGN, CAMPAIGN_COUNT, 1],
    ['remix', REMIX_START, REMIX_COUNT, 1],
    ['power', POWER_START, POWER_COUNT, -1],
  ] as const;
  for (const [namespace, start, count, direction] of windows) {
    it('audits the first published ' + namespace + ' seed window', async () => {
      const seeds = Array.from({ length: count }, (_, i) => start + direction * i);
      const audit = await auditGeneratedReferences(seeds);
      expect(audit.results.map((row) => row.seed)).toEqual(seeds);
      const failures = audit.results.filter((row) => row.status !== 'verified');
      console.info(
        'KINETIC_GENERATED_AUDIT',
        JSON.stringify({
          namespace,
          count,
          verified: audit.verified,
          failures: failures.map(({ seed, status }) => ({ seed, status })),
        }),
      );
      expect(audit.verified + failures.length).toBe(count);
      expect(audit.verified).toBeGreaterThan(0);
    }, 30000);
  }
});

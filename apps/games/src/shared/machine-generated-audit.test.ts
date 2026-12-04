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
    const oversized = Array.from({ length: GENERATED_AUDIT_LIMIT + 1 }, (_, i) => FIRST_CAMPAIGN + i);
    await expect(auditGeneratedReferences(oversized)).rejects.toThrow('size');
    await expect(auditGeneratedReferences([FIRST_CAMPAIGN], 901)).rejects.toThrow('budget');
    const audit = await auditGeneratedReferences([FIRST_CAMPAIGN], 1);
    expect(audit.verified).toBe(0);
    expect(audit.results[0]).toMatchObject({
      seed: FIRST_CAMPAIGN,
      status: 'unsolved',
      result: { won: false, counterexample: { tick: 1 } },
    });
  });

  async function auditWindow(namespace: string, start: number, count: number, direction: number) {
    const seeds = Array.from({ length: count }, (_, i) => start + direction * i);
    const audit = await auditGeneratedReferences(seeds);
    expect(audit.results.map((row) => row.seed)).toEqual(seeds);
    const failures = audit.results.filter((row) => row.status !== 'verified');
    const summary = { namespace, count, verified: audit.verified, failures };
    console.info('KINETIC_GENERATED_AUDIT', JSON.stringify(summary));
    expect(failures).toEqual([]);
    expect(audit.verified).toBe(count);
  }

  it('audits the first published gravity seed window', async () => {
    await auditWindow('gravity', FIRST_CAMPAIGN, CAMPAIGN_COUNT, 1);
  });

  it('audits the first published remix seed window', async () => {
    await auditWindow('remix', REMIX_START, REMIX_COUNT, 1);
  });

  it('audits the first published power seed window', async () => {
    await auditWindow('power', POWER_START, POWER_COUNT, -1);
  });
});

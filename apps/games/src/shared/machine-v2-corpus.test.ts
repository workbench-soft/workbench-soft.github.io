import { describe, expect, it } from 'vitest';
import { auditV2Seeds } from './machine-v2-audit.ts';
import { v2CorpusSeeds } from './machine-v2-corpus.ts';
import { V2_COUNT, V2_START, V2_END, v2Seed, v2LevelId } from './machine-v2-id.ts';
import { v2AuditIssues } from './machine-v2-audit-quality.ts';

describe('W06 V2 corpus and resource bounds', () => {
  it('keeps both seed boundaries exact and rejects invalid namespaces and work budgets', async () => {
    expect(v2LevelId(1)).toBe(V2_START);
    expect(v2LevelId(V2_COUNT)).toBe(V2_END);
    expect(v2Seed(V2_END)).toBe(V2_COUNT);
    for (const seed of [0, -1, 0.5, NaN, Infinity, V2_COUNT + 1, Number.MAX_SAFE_INTEGER])
      expect(() => v2LevelId(seed)).toThrow('Invalid V2 seed');
    for (const id of [V2_START + 1, V2_END - 1, NaN, -Infinity])
      expect(() => v2Seed(id)).toThrow('Invalid V2 mission ID');
    for (const count of [0, 1001, 1.5, NaN]) expect(() => v2CorpusSeeds(count)).toThrow('Invalid V2 corpus size');
    await expect(auditV2Seeds([])).rejects.toThrow('size');
    await expect(auditV2Seeds([1, 1])).rejects.toThrow('Duplicate');
    await expect(auditV2Seeds([V2_COUNT + 1])).rejects.toThrow('seed');
    await expect(auditV2Seeds([1], 901)).rejects.toThrow('budget');
    const seeds = v2CorpusSeeds(1000);
    expect(new Set(seeds).size).toBe(1000);
    expect(seeds).toContain(1);
    expect(seeds).toContain(V2_COUNT);
    expect(v2CorpusSeeds(1000)).toEqual(seeds);
  });

  it('verifies 100 stratified seeds, their counterexamples and placement alternatives', async () => {
    const audit = await auditV2Seeds(v2CorpusSeeds(100));
    const { failures, seeds, ...summary } = audit;
    console.info('KINETIC_V2_SMOKE', JSON.stringify({ ...summary, seeds, failures: failures.slice(0, 1) }));
    expect(failures).toEqual([]);
    expect(audit.verified).toBe(100);
    expect(v2AuditIssues(audit)).toEqual([]);
  }, 180_000);
});

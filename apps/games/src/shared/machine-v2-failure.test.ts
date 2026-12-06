import { describe, expect, it, vi } from 'vitest';
import { auditV2Seeds } from './machine-v2-audit.ts';
import { v2FailureRecipe } from './machine-v2-diagnostic.ts';
import { v2AuditIssues } from './machine-v2-audit-quality.ts';
import { V2_START } from './machine-v2-id.ts';
import * as verification from './machine-reference-verification.ts';

describe('W06 reproducible failures and corpus gates', () => {
  it('retains an observed bounded counterexample for a tick-limited reference', async () => {
    const audit = await auditV2Seeds([1], 1);
    expect(audit.verified).toBe(0);
    expect(audit.failures[0]).toMatchObject({
      seed: 1,
      generatorVersion: 2,
      reference: { won: false, tick: 1, counterexample: { tick: 1, trace: { tick: 1 } } },
    });
  });

  it('keeps an executable recipe when reference verification throws before reporting a trace', async () => {
    const spy = vi.spyOn(verification, 'verifyReference').mockRejectedValueOnce(Error('reference fault'));
    try {
      const audit = await auditV2Seeds([1]);
      expect(audit.verified).toBe(0);
      expect(audit.failures[0]).toMatchObject({
        seed: 1,
        missionId: V2_START,
        generatorVersion: 2,
        namespace: 'v2',
        stage: 'generation-or-reference-exception',
        tick: null,
        trace: null,
        error: 'reference fault',
      });
      expect(audit.failures[0]).toHaveProperty('recipe.solutionWires');
      expect(audit.failures[0]).toHaveProperty('blueprint.parts');
      expect(v2FailureRecipe(V2_START, 'plain fault')).toHaveProperty('error', 'plain fault');
    } finally {
      spy.mockRestore();
    }
  });

  it('uses the same verified coverage gates for the smoke and nightly runners', () => {
    const empty = {
      count: 100,
      verified: 0,
      patterns: [],
      fragments: [],
      familyCombinations: [],
      distinctFingerprints: 0,
    };
    expect(v2AuditIssues(empty)).toHaveLength(5);
    expect(
      v2AuditIssues({
        ...empty,
        verified: 100,
        patterns: Array.from({ length: 12 }, (_, i) => 'pattern-' + i),
        fragments: Array.from({ length: 30 }, (_, i) => 'fragment-' + i),
        familyCombinations: Array.from({ length: 10 }, (_, i) => 'family-' + i),
        distinctFingerprints: 50,
      }),
    ).toEqual([]);
  });
});

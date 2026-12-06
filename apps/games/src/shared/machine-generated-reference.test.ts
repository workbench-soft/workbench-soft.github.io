import { describe, expect, it } from 'vitest';
import { FIRST_CAMPAIGN, MAX_LEVEL } from './machine-campaign.ts';
import { REMIX_START } from './machine-remix.ts';
import { POWER_START } from './machine-power-remix.ts';
import { getLevel } from './machine-levels.ts';
import { generatedReference, verifyGeneratedReference } from './machine-generated-reference.ts';

describe('W02 legacy generated reference contract', () => {
  it('preserves published seed namespaces and rejects non-generated IDs', () => {
    expect(generatedReference(FIRST_CAMPAIGN)?.namespace).toBe('gravity');
    expect(generatedReference(REMIX_START - 1)?.namespace).toBe('gravity');
    expect(generatedReference(REMIX_START)?.namespace).toBe('remix');
    expect(generatedReference(MAX_LEVEL)?.namespace).toBe('remix');
    expect(generatedReference(POWER_START)?.namespace).toBe('power');
    for (const id of [-1, -2, 0, 2, NaN, Infinity, 3.5, Number.MAX_SAFE_INTEGER, -Number.MAX_SAFE_INTEGER]) {
      expect(generatedReference(id)).toBeUndefined();
    }
  });

  for (const id of [FIRST_CAMPAIGN, REMIX_START, POWER_START]) {
    it('verifies the published recipe through the authoritative solver: ' + id, async () => {
      const reference = generatedReference(id)!;
      // W05 redacts construction hints from public templates; every physical
      // field, title and description still follows the original seed mapping.
      expect({ ...reference.puzzle.level, hint: undefined }).toEqual({ ...getLevel(id), hint: undefined });
      const result = await verifyGeneratedReference(id);
      expect(result.seed).toBe(id);
      expect(result.generatorVersion).toBe(1);
      expect(result.namespace).toBe(reference.namespace);
      expect(result.won).toBe(true);
      expect(result.completedGoals).toHaveLength(reference.puzzle.level.goals.length);
      expect(await verifyGeneratedReference(id)).toEqual(result);
    });
  }

  it('returns a reproducible bounded failure recipe', async () => {
    const result = await verifyGeneratedReference(FIRST_CAMPAIGN, 1);
    expect(result.won).toBe(false);
    expect(result.counterexample?.tick).toBe(1);
    expect(result.counterexample?.blueprint.parts.length).toBeGreaterThan(0);
    await expect(verifyGeneratedReference(-2)).rejects.toThrow('Unknown generated mission');
  });
});

import { describe, expect, it } from 'vitest';
import { authoredAt, authoredId } from './machine-authored.ts';
import { FIRST_CAMPAIGN } from './machine-campaign.ts';
import { generatedReference } from './machine-generated-reference.ts';
import { verifyReference } from './machine-reference-verification.ts';

describe('W02 authoritative mission identity guard', () => {
  it('rejects a valid recipe carrying different goal rules', async () => {
    const id = authoredId(0);
    const original = authoredAt(id)!;
    const changed = structuredClone(original);
    changed.level.goals[0].x += 1;
    await expect(verifyReference(id, changed)).rejects.toThrow('Reference mission rules do not match published ID');
    const renamed = { ...original, level: { ...original.level, title: 'Renamed' } };
    expect(await verifyReference(id, renamed)).toEqual(await verifyReference(id, original));
  });

  it('hashes and simulates the same recipe if the caller mutates its input', async () => {
    const id = authoredId(0);
    const original = authoredAt(id)!;
    const expected = await verifyReference(id, original);
    const input = structuredClone(original);
    expect(input.solution.length).toBeGreaterThan(0);
    const pending = verifyReference(id, input);
    input.solution.length = 0;
    input.level.goals[0].x += 1;
    expect(await pending).toEqual(expected);
  });

  it('rejects a recipe from another generated seed', async () => {
    const reference = generatedReference(FIRST_CAMPAIGN)!;
    const next = FIRST_CAMPAIGN + 1;
    const result = verifyReference(next, reference.puzzle);
    await expect(result).rejects.toThrow('Reference mission rules do not match published ID');
  });
});

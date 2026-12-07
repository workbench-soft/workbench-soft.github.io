import { describe, expect, it } from 'vitest';
import { verifyCustomPublication } from './machine-custom-publication-verify.ts';
import { publicationFixture } from './machine-custom-publication-fixture.ts';
import { reopenPrivateMission } from '../src/shared/machine-custom-draft-import.ts';
import { createCustomDraft } from '../src/shared/machine-custom-draft.ts';
import { createPlayerAttempt } from '../src/shared/machine-custom-attempt-record.ts';
import { playerChallengeFromDraft } from '../src/shared/machine-custom-player.ts';
import { part } from '../src/shared/machine-puzzle-builder.ts';

describe('Authoritative independent stock and budget', () => {
  it('accepts a verified reference and rejects extra parts or substituted stock rules', async () => {
    const original = publicationFixture();
    const { design, options } = reopenPrivateMission(original.draft);
    const stock = { budget: 1, inventory: { beam: 1, ramp: 1 } };
    const draft = createCustomDraft(design, { ...options, stock });
    const challenge = playerChallengeFromDraft(draft);
    const attempt = createPlayerAttempt(challenge, original.attempt.placed);
    const submission = { schemaVersion: 1, draft, attempt };
    const result = await verifyCustomPublication(submission);
    if (result.kind !== 'verified') throw Error('Expected verified mission');
    expect(result.revision.challenge.level.inventory).toEqual(stock.inventory);
    expect(result.revision.challenge.level.budget).toBe(1);
    const ramp = part('player-1', 'ramp', 600, 300);
    await expect(
      verifyCustomPublication({ ...submission, attempt: { ...attempt, placed: [...attempt.placed, ramp] } }),
    ).rejects.toThrow('part budget is exhausted');
    await expect(verifyCustomPublication({ ...submission, attempt: original.attempt })).rejects.toThrow(
      'Player attempt belongs to another mission revision',
    );
  });
});

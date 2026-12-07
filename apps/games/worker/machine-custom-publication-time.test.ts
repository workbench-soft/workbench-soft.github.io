import { describe, expect, it } from 'vitest';
import { verifyCustomPublication } from './machine-custom-publication-verify.ts';
import { publicationFixture } from './machine-custom-publication-fixture.ts';
import { reopenPrivateMission } from '../src/shared/machine-custom-draft-import.ts';
import { createCustomDraft } from '../src/shared/machine-custom-draft.ts';
import { createPlayerAttempt } from '../src/shared/machine-custom-attempt-record.ts';
import { playerChallengeFromDraft } from '../src/shared/machine-custom-player.ts';

function timedSubmission(maxTicks: number) {
  const original = publicationFixture();
  const { design, options } = reopenPrivateMission(original.draft);
  const target = design.parts.find((part) => part.id === options.targetId);
  if (!target) throw Error('Missing fixture target');
  target.y = -500;
  const draft = createCustomDraft(design, { ...options, maxTicks });
  const attempt = createPlayerAttempt(playerChallengeFromDraft(draft), original.attempt.placed);
  return { schemaVersion: 1, draft, attempt };
}

describe('Authoritative custom mission time enforcement', () => {
  it('cannot publish a solution that solves only beyond the selected limit', async () => {
    const long = timedSubmission(900);
    const result = await verifyCustomPublication(long);
    if (result.kind !== 'verified') throw Error('Expected long-drop reference');
    expect(result.reference.ticks).toBeGreaterThan(60);
    const short = timedSubmission(60);
    expect(await verifyCustomPublication(short)).toEqual({ kind: 'unsolved' });
    await expect(verifyCustomPublication({ ...short, attempt: long.attempt })).rejects.toThrow(
      'Player attempt belongs to another mission revision',
    );
  });
});

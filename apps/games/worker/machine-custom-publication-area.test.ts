import { describe, expect, it } from 'vitest';
import { verifyCustomPublication } from './machine-custom-publication-verify.ts';
import { publicationFixture } from './machine-custom-publication-fixture.ts';
import { reopenPrivateMission } from '../src/shared/machine-custom-draft-import.ts';
import { createCustomDraft } from '../src/shared/machine-custom-draft.ts';
import { createPlayerAttempt } from '../src/shared/machine-custom-attempt-record.ts';
import { playerChallengeFromDraft } from '../src/shared/machine-custom-player.ts';

describe('Authoritative custom construction area', () => {
  it('publishes valid attempts and rejects forged placements and rule substitutions', async () => {
    const original = publicationFixture();
    const { design, options } = reopenPrivateMission(original.draft);
    const buildArea = { minX: 480, minY: 300, maxX: 500, maxY: 320 };
    const draft = createCustomDraft(design, { ...options, buildArea });
    const challenge = playerChallengeFromDraft(draft);
    const attempt = createPlayerAttempt(challenge, original.attempt.placed);
    const submission = { schemaVersion: 1, draft, attempt };
    const result = await verifyCustomPublication(submission);
    if (result.kind !== 'verified') throw Error('Expected verified bounded mission');
    expect(result.revision.challenge.buildArea).toEqual(buildArea);
    expect(result.reference.placed).toEqual(attempt.placed);
    await expect(
      verifyCustomPublication({
        ...submission,
        attempt: { ...attempt, placed: [{ ...attempt.placed[0], x: 479 }] },
      }),
    ).rejects.toThrow('custom-error:buildPlace');
    await expect(verifyCustomPublication({ ...submission, attempt: original.attempt })).rejects.toThrow(
      'Player attempt belongs to another mission revision',
    );
  });
});

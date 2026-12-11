import { describe, expect, it } from 'vitest';
import { createCustomDraft } from './machine-custom-draft.ts';
import { reopenPrivateMission } from './machine-custom-draft-import.ts';
import { playerChallengeFromDraft } from './machine-custom-player.ts';
import { decodePlayerChallenge } from './machine-custom-player-import.ts';
import { decodeCustomRevisionList } from './machine-custom-revision-summary.ts';
import { digest } from './machine-mission-rule-digest.ts';
import { part } from './machine-puzzle-builder.ts';

const design = { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] };
const options = { title: 'Catch', description: 'Catch.', hint: '', targetId: 'ball', lockedIds: [], x: 480, y: 270 };
const previousRevisionId = 'a'.repeat(64);

describe('Own revision lineage', () => {
  it('carries the earlier revision through the draft, challenge and library summary', async () => {
    const draft = createCustomDraft(design, { ...options, previousRevisionId });
    expect(reopenPrivateMission(structuredClone(draft)).options.previousRevisionId).toBe(previousRevisionId);
    const challenge = playerChallengeFromDraft(draft);
    expect(decodePlayerChallenge(structuredClone(challenge)).previousRevisionId).toBe(previousRevisionId);
    const plain = playerChallengeFromDraft(createCustomDraft(design, options));
    expect(plain).not.toHaveProperty('previousRevisionId');
    expect(await digest(challenge)).not.toBe(await digest(plain));
    const summary = { revisionId: 'b'.repeat(64), title: 'Catch', description: 'Catch.', budget: 1 };
    expect(decodeCustomRevisionList([{ ...summary, previousRevisionId }])[0]?.previousRevisionId).toBe(
      previousRevisionId,
    );
  });

  it('rejects malformed lineage', () => {
    expect(() => createCustomDraft(design, { ...options, previousRevisionId: 'v1' })).toThrow(
      'custom-objective:lineage',
    );
    const challenge = playerChallengeFromDraft(createCustomDraft(design, options));
    expect(() => decodePlayerChallenge({ ...challenge, previousRevisionId: 'v1' })).toThrow(
      'Invalid or unsupported player challenge.',
    );
  });
});

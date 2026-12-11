import { describe, expect, it } from 'vitest';
import { createCustomDraft } from '../src/shared/machine-custom-draft.ts';
import { playerChallengeFromDraft } from '../src/shared/machine-custom-player.ts';
import { createPlayerAttempt } from '../src/shared/machine-custom-attempt-record.ts';
import { part } from '../src/shared/machine-puzzle-builder.ts';
import { verifyCustomPublication } from './machine-custom-publication-verify.ts';

function revealed(solutionY: number) {
  const draft = createCustomDraft(
    { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, solutionY)], links: [] },
    {
      reveal: 'solution',
      title: 'Catch',
      description: 'Catch.',
      hint: 'Low beam',
      targetId: 'ball',
      lockedIds: [],
      x: 480,
      y: 270,
    },
  );
  const attempt = createPlayerAttempt(playerChallengeFromDraft(draft), [part('player-0', 'beam', 480, 300)]);
  return { schemaVersion: 1, draft, attempt };
}

describe('Author-shared help in server publication', () => {
  it('publishes the hint and a shared solution that the server replays', async () => {
    const result = await verifyCustomPublication(revealed(300));
    if (result.kind !== 'verified') throw Error('Expected a verified revision');
    expect(result.revision.challenge.hint).toBe('Low beam');
    expect(result.revision.challenge.solution).toEqual([part('player-0', 'beam', 480, 300)]);
  });

  it('rejects a shared solution that does not complete the mission', async () => {
    await expect(verifyCustomPublication(revealed(800))).rejects.toThrow('custom-objective:solution');
  });
});

import { describe, expect, it } from 'vitest';
import { executeCustomMissionJob } from './custom-mission-worker-job.ts';
import { createCustomDraft } from '../shared/machine-custom-draft.ts';
import { createPlayerAttempt } from '../shared/machine-custom-attempt-record.ts';
import { preparePlayerChallenge } from '../shared/machine-custom-player.ts';
import { runPlayerAttempt } from '../shared/machine-custom-player-attempt.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import { customAttemptFixture } from './custom-attempt-fixture.ts';

function draft(x = 480, y = 270) {
  return createCustomDraft(
    { parts: [part('ball', 'ball', 480, 100), part('secret', 'beam', 480, 300)], links: [] },
    { title: 'Catch', description: 'Catch the ball.', hint: 'Private hint', targetId: 'ball', lockedIds: [], x, y },
  );
}

describe('Isolated custom mission physics job', () => {
  it('uses identical reference physics and returns only a local verdict', async () => {
    const input = draft();
    const before = structuredClone(input);
    const reference = await preparePlayerChallenge(input);
    if (reference.kind !== 'solved') throw Error('Expected a solved reference');
    expect(await executeCustomMissionJob({ kind: 'draft', draft: input })).toEqual({
      kind: 'solved',
      ticks: reference.ticks,
    });
    expect(input).toEqual(before);
    expect(await executeCustomMissionJob({ kind: 'draft', draft: draft(480, 100) })).toEqual({ kind: 'trivial' });
    expect(await executeCustomMissionJob({ kind: 'draft', draft: draft(900) })).toEqual({ kind: 'unsolved' });
  });

  it('matches the shared authoritative attempt validator and rejects forged job input', async () => {
    const challenge = customAttemptFixture();
    const attempt = createPlayerAttempt(challenge, [part('player-0', 'beam', 480, 300)]);
    expect(await executeCustomMissionJob({ kind: 'attempt', attempt })).toEqual(
      await runPlayerAttempt(attempt.challenge, attempt.placed),
    );
    await expect(executeCustomMissionJob({ kind: 'attempt', attempt: { ...attempt, won: true } })).rejects.toThrow(
      'Invalid or unsupported player attempt',
    );
    await expect(executeCustomMissionJob({ kind: 'draft', draft: draft(), verified: true })).rejects.toThrow(
      'Invalid mission worker job',
    );
  });
});

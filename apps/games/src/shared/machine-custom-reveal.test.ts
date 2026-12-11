import { describe, expect, it } from 'vitest';
import { createCustomDraft, type CustomDraftOptions } from './machine-custom-draft.ts';
import { playerChallengeFromDraft } from './machine-custom-player.ts';
import { decodePlayerChallenge } from './machine-custom-player-import.ts';
import { reopenPrivateMission } from './machine-custom-draft-import.ts';
import { runPlayerAttempt } from './machine-custom-player-attempt.ts';
import { digest } from './machine-mission-rule-digest.ts';
import { part } from './machine-puzzle-builder.ts';

const design = { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] };
const options: CustomDraftOptions = {
  title: 'Catch',
  description: 'Catch the ball.',
  hint: 'Low beam',
  targetId: 'ball',
  lockedIds: [],
  x: 480,
  y: 270,
};
const challenge = (extra: Partial<CustomDraftOptions> = {}) =>
  playerChallengeFromDraft(createCustomDraft(design, { ...options, ...extra }));

describe('Author-shared hint and solution', () => {
  it('keeps help private unless the author chose to share it', async () => {
    const plain = challenge();
    expect(plain).not.toHaveProperty('hint');
    expect(plain).not.toHaveProperty('solution');
    expect(challenge({ reveal: 'hint' })).toMatchObject({ hint: 'Low beam' });
    expect(challenge({ reveal: 'hint' })).not.toHaveProperty('solution');
    expect(await digest(challenge({ reveal: 'hint' }))).not.toBe(await digest(plain));
  });

  it('shares a decodable solution that completes the mission', async () => {
    const shared = challenge({ reveal: 'solution' });
    expect(shared.solution).toEqual([part('player-0', 'beam', 480, 300)]);
    expect(decodePlayerChallenge(structuredClone(shared))).toEqual(shared);
    expect(await runPlayerAttempt(shared, shared.solution!)).toMatchObject({ kind: 'solved' });
    const draft = createCustomDraft(design, { ...options, reveal: 'solution' });
    expect(reopenPrivateMission(structuredClone(draft)).options.reveal).toBe('solution');
  });

  it('rejects invalid choices and forged help', () => {
    expect(() => challenge({ reveal: 'hint', hint: ' ' })).toThrow('custom-objective:hint');
    expect(() => challenge({ reveal: 'all' as never })).toThrow('custom-objective:reveal');
    const shared = challenge({ reveal: 'solution' });
    const forged = [
      { ...shared, solution: [{ ...shared.solution![0], id: 'challenge-0' }] },
      { ...shared, solution: [...shared.solution!, part('player-1', 'beam', 480, 400)] },
      { ...shared, solution: [] },
      { ...shared, hint: '' },
    ];
    for (const value of forged)
      expect(() => decodePlayerChallenge(value)).toThrow('Invalid or unsupported player challenge.');
  });
});

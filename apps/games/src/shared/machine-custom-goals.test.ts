import { describe, expect, it } from 'vitest';
import { createCustomDraft } from './machine-custom-draft.ts';
import { verifyCustomDraft } from './machine-custom-draft-verify.ts';
import { reopenPrivateMission } from './machine-custom-draft-import.ts';
import { playerChallengeFromDraft } from './machine-custom-player.ts';
import { decodePlayerChallenge } from './machine-custom-player-import.ts';
import { remixCustomMission } from './machine-custom-remix.ts';
import { part } from './machine-puzzle-builder.ts';

const design = () => ({
  parts: [
    part('ball', 'ball', 480, 100),
    part('platform', 'beam', 480, 300),
    part('ledge', 'beam', 700, 308),
    part('domino', 'domino', 700, 268, 0.9),
    part('crate', 'crate', 300, 100),
  ],
  links: [],
});
const options = {
  title: 'Catch and topple',
  description: 'Catch the ball while the domino falls.',
  hint: '',
  targetId: 'ball',
  lockedIds: ['ledge'],
  x: 480,
  y: 270,
};
const revision = 'a'.repeat(64);

describe('W12 additional custom objectives', () => {
  it('keeps the legacy single-goal shape when no objective is added', () => {
    const draft = createCustomDraft(design(), { ...options, lockedIds: ['ledge', 'domino', 'crate'] });
    expect(draft.level.goals).toEqual([{ id: 'challenge-0', kind: 'deliver', x: 480, y: 270, maxSpeed: 35 }]);
  });

  it('locks objective parts, solves every goal and round-trips through files', async () => {
    const extraGoals = [{ kind: 'topple' as const, partId: 'domino' }];
    const draft = createCustomDraft(design(), { ...options, lockedIds: ['ledge', 'crate'], extraGoals });
    expect(draft.level.goals[1]).toEqual({ id: 'challenge-3', kind: 'topple', x: 700, y: 268 });
    expect(draft.solution.map((p) => p.id)).toEqual(['solution-1']);
    expect(await verifyCustomDraft(draft)).toMatchObject({ kind: 'solved' });
    const reopened = reopenPrivateMission(JSON.parse(JSON.stringify(draft)));
    expect(reopened.options.extraGoals).toEqual([{ kind: 'topple', partId: 'challenge-3' }]);
    expect(reopened.options.lockedIds).toEqual(['challenge-2', 'challenge-4']);
    const challenge = playerChallengeFromDraft(draft);
    expect(decodePlayerChallenge(JSON.parse(JSON.stringify(challenge)))).toEqual(challenge);
    const remix = remixCustomMission(challenge, revision, [{ ...draft.solution[0], id: 'player-1' }]);
    const remixed = createCustomDraft(remix.design, remix.options).level.goals;
    expect(remixed.map(({ kind, x, y }) => [kind, x, y])).toEqual(
      draft.level.goals.map(({ kind, x, y }) => [kind, x, y]),
    );
  });

  it('supports a second delivery target', () => {
    const extraGoals = [{ kind: 'deliver' as const, partId: 'crate', x: 300, y: 270 }];
    const draft = createCustomDraft(design(), { ...options, lockedIds: ['ledge', 'domino'], extraGoals });
    expect(draft.level.goals[1]).toEqual({ id: 'challenge-4', kind: 'deliver', x: 300, y: 270, maxSpeed: 35 });
  });

  it('rejects unsafe objective choices', () => {
    const make = (extraGoals: never[] | object[]) =>
      createCustomDraft(design(), { ...options, extraGoals: extraGoals as never });
    expect(() => make([{ kind: 'topple', partId: 'ball' }])).toThrow('custom-objective:part');
    expect(() => make([{ kind: 'topple', partId: 'ledge' }])).toThrow('custom-objective:part');
    expect(() => make([{ kind: 'deliver', partId: 'domino', x: 1e9, y: 0 }])).toThrow('custom-objective:destination');
    expect(() => make([{ kind: 'spin', partId: 'domino' }])).toThrow('custom-objective:kind');
    const many = Array.from({ length: 4 }, () => ({ kind: 'topple', partId: 'domino' }));
    expect(() => make(many)).toThrow('custom-objective:limit');
    const flat = { ...design(), parts: design().parts.map((p) => (p.id === 'domino' ? { ...p, a: 1.57 } : p)) };
    expect(() => createCustomDraft(flat, { ...options, extraGoals: [{ kind: 'topple', partId: 'domino' }] })).toThrow(
      'custom-objective:upright',
    );
  });

  it('rejects forged player objectives', () => {
    const extraGoals = [{ kind: 'topple' as const, partId: 'domino' }];
    const challenge = playerChallengeFromDraft(createCustomDraft(design(), { ...options, extraGoals }));
    const forge = (goals: unknown[]) => () =>
      decodePlayerChallenge({ ...challenge, level: { ...challenge.level, goals } });
    const [primary, topple] = challenge.level.goals;
    expect(forge([topple, primary])).toThrow('Invalid or unsupported player challenge.');
    expect(forge([primary, { ...topple, x: topple.x + 1 }])).toThrow('Invalid or unsupported player challenge.');
    expect(forge([primary, { ...topple, kind: 'spin', spin: 1 }])).toThrow('Invalid or unsupported player challenge.');
    expect(forge([primary, primary])).toThrow('Invalid or unsupported player challenge.');
    expect(forge([primary, topple, topple, topple, topple])).toThrow('Invalid or unsupported player challenge.');
  });
});

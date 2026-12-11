import { describe, expect, it } from 'vitest';
import { createCustomDraft } from './machine-custom-draft.ts';
import { verifyCustomDraft } from './machine-custom-draft-verify.ts';
import { reopenPrivateMission } from './machine-custom-draft-import.ts';
import { playerChallengeFromDraft } from './machine-custom-player.ts';
import { decodePlayerChallenge } from './machine-custom-player-import.ts';
import { runPlayerAttempt } from './machine-custom-player-attempt.ts';
import { createPlayerAttempt, decodePlayerAttempt } from './machine-custom-attempt-record.ts';
import { remixCustomMission } from './machine-custom-remix.ts';
import { connectionUse, customLinks } from './machine-custom-connections.ts';
import { part } from './machine-puzzle-builder.ts';
import type { Link } from './machine.ts';

// A loose plank catches the ball only while a rigid joint holds it to a mount.
const weld: Link = { id: 'w', from: 'mount', to: 'plank', length: 120, type: 'weld' };
const design = (links: Link[] = [weld]) => ({
  parts: [part('ball', 'ball', 480, 100), part('plank', 'plank', 480, 300), part('mount', 'rigidMount', 600, 300)],
  links,
});
const options = {
  title: 'Hold the plank',
  description: 'Fix the plank so it catches the ball.',
  hint: '',
  targetId: 'ball',
  lockedIds: ['plank'],
  x: 480,
  y: 270,
};
const mount = part('player-0', 'rigidMount', 600, 300);
const weldWire: [string, string] = ['player-0', 'challenge-1'];

describe('W12 custom mission connection budgets', () => {
  it('captures connections as reference pairs with a per-kind budget and replays them', async () => {
    const draft = createCustomDraft(design(), options);
    expect(draft.solutionWires).toEqual([['solution-2', 'challenge-1']]);
    expect(draft.level).toMatchObject({ welds: 1 });
    expect(await verifyCustomDraft(draft)).toMatchObject({ kind: 'solved' });
    const challenge = playerChallengeFromDraft(draft);
    expect(challenge.level.welds).toBe(1);
    expect(decodePlayerChallenge(structuredClone(challenge))).toEqual(challenge);
    expect(await runPlayerAttempt(challenge, [mount])).toEqual({ kind: 'unsolved' });
    expect(await runPlayerAttempt(challenge, [mount], undefined, [weldWire])).toMatchObject({ kind: 'solved' });
  });

  it('lets the author raise a budget but not below the reference, and reopens it', () => {
    const draft = createCustomDraft(design(), { ...options, connections: { welds: 2, wires: 1 } });
    expect(draft.level).toMatchObject({ welds: 2, wires: 1 });
    expect(reopenPrivateMission(structuredClone(draft)).options.connections).toEqual({ welds: 2, wires: 1 });
    expect(reopenPrivateMission(createCustomDraft(design(), options)).options.connections).toBeUndefined();
    expect(() => createCustomDraft(design(), { ...options, connections: { welds: 0 } })).toThrow(
      'custom-objective:connectionBudget',
    );
    expect(() => createCustomDraft(design(), { ...options, connections: { cables: 1 } as never })).toThrow(
      'custom-objective:connectionBudget',
    );
  });

  it('rejects forged, disallowed and over-budget player connections', () => {
    const challenge = playerChallengeFromDraft(createCustomDraft(design(), options));
    const attempt = createPlayerAttempt(challenge, [mount], [weldWire]);
    expect(attempt.wires).toEqual([weldWire]);
    expect(decodePlayerAttempt(structuredClone(attempt))).toEqual(attempt);
    expect(() => createPlayerAttempt(challenge, [mount], [['player-0', 'missing']])).toThrow(
      'custom-objective:connection',
    );
    expect(() => createPlayerAttempt(challenge, [mount], [weldWire, weldWire])).toThrow('custom-objective:connection');
    const stock = { budget: 2, inventory: { rigidMount: 2 } };
    const twoMounts = playerChallengeFromDraft(createCustomDraft(design(), { ...options, stock }));
    const second = part('player-1', 'rigidMount', 480, 160);
    expect(() => createPlayerAttempt(twoMounts, [mount, second], [weldWire, ['player-1', 'challenge-0']])).toThrow(
      'custom-objective:connectionBudget',
    );
    expect(() => decodePlayerAttempt({ ...attempt, wires: [] })).toThrow('Invalid or unsupported player attempt.');
    expect(() => decodePlayerAttempt({ ...attempt, wires: [['player-0', 'challenge-1', 'weld']] })).toThrow(
      'custom-objective:connection',
    );
  });

  it('keeps connection-free drafts, challenges and attempts in their legacy shape', () => {
    const draft = createCustomDraft(design([]), { ...options, lockedIds: [] });
    expect(Object.keys(draft)).toEqual(['schemaVersion', 'visibility', 'level', 'solution']);
    expect(Object.keys(draft.level)).toEqual('title description hint parts goals inventory budget'.split(' '));
    const challenge = playerChallengeFromDraft(draft);
    expect(Object.keys(challenge.level)).toEqual(['title', 'description', 'parts', 'goals', 'budget', 'inventory']);
    expect(Object.keys(createPlayerAttempt(challenge, []))).toEqual(['schemaVersion', 'kind', 'challenge', 'placed']);
  });

  it('carries connections into a private remix and counts each kind', () => {
    const challenge = playerChallengeFromDraft(createCustomDraft(design(), options));
    const remix = remixCustomMission(challenge, 'a'.repeat(64), [mount], [weldWire]);
    expect(connectionUse(remix.design.links)).toEqual({ welds: 1 });
    expect(createCustomDraft(remix.design, remix.options).solutionWires).toEqual([['solution-2', 'challenge-1']]);
    expect(() => customLinks(design().parts, [['mount', 'plank']], {})).toThrow('custom-objective:connectionBudget');
  });
});

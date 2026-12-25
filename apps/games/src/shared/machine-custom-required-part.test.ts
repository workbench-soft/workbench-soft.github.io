import { describe, expect, it } from 'vitest';
import { createCustomDraft } from './machine-custom-draft.ts';
import { reopenPrivateMission } from './machine-custom-draft-import.ts';
import { playerDesign } from './machine-custom-player-design.ts';
import { decodePlayerChallenge } from './machine-custom-player-import.ts';
import { preparePlayerChallenge } from './machine-custom-player.ts';
import { solveCustomLevel, verifyCustomDraft } from './machine-custom-draft-verify.ts';
import type { Kind } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';

const parts = [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)];
const options = { title: 'Catch', description: 'Catch it.', hint: '', targetId: 'ball', lockedIds: [], x: 480, y: 270 };
const stock = { budget: 1, inventory: { beam: 1, bumper: 1 } };
const draft = (requiredKind?: Kind, more = {}) =>
  createCustomDraft({ parts, links: [] }, { ...options, stock, ...more, ...(requiredKind ? { requiredKind } : {}) });
const json = (value: unknown) => JSON.parse(JSON.stringify(value));

async function challenge() {
  const result = await preparePlayerChallenge(draft('beam'));
  if (result.kind !== 'solved') throw Error('Expected a solved reference');
  return result.challenge;
}

describe('P04 required part', () => {
  it('leaves a mission without the rule unchanged', () => {
    expect(draft().level.goals).toEqual([{ id: 'challenge-0', kind: 'deliver', x: 480, y: 270, maxSpeed: 35 }]);
  });

  it('keeps the rule in the private draft and in the player file', async () => {
    expect(reopenPrivateMission(json(draft('beam'))).options.requiredKind).toBe('beam');
    const player = await challenge();
    expect(player.level.goals[0]!.via).toBe('beam');
    expect(decodePlayerChallenge(json(player))).toEqual(player);
  });

  it('does not accept a delivery that never touches the part', async () => {
    expect(await verifyCustomDraft(draft('bumper'))).toEqual({ kind: 'unsolved' });
    const { level } = await challenge();
    const placed = [part('player-0', 'beam', 480, 300)];
    const design = playerDesign(await challenge(), placed);
    expect(await solveCustomLevel(level, design)).toBeTypeOf('number');
    const other = { ...level, goals: [{ ...level.goals[0]!, via: 'bumper' as const }] };
    expect(await solveCustomLevel(other, design)).toBeUndefined();
  });

  it('rejects a part the player cannot place', async () => {
    expect(() => draft('domino')).toThrow('custom-objective:required');
    const player = json(await challenge());
    for (const via of ['domino', ['beam'], 'toString', 7]) {
      player.level.goals[0].via = via;
      expect(() => decodePlayerChallenge(player)).toThrow('custom-error:file');
    }
  });
});

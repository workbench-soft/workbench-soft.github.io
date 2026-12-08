import { describe, expect, it } from 'vitest';
import { createCustomDraft } from './machine-custom-draft.ts';
import { parsePlayerChallenge } from './machine-custom-player-import.ts';
import { preparePlayerChallenge } from './machine-custom-player.ts';
import { part } from './machine-puzzle-builder.ts';

function fixture(x = 480, y = 270) {
  return createCustomDraft(
    { parts: [part('ball', 'ball', 480, 100), part('secret', 'beam', 480, 300)], links: [] },
    { title: 'Catch', description: 'Catch the ball.', hint: 'Secret solution', targetId: 'ball', lockedIds: [], x, y },
  );
}

describe('W12 player-only challenge package', () => {
  it('runs the reference and exports only the starting scene, rules and inventory', async () => {
    const draft = fixture();
    const before = structuredClone(draft);
    const result = await preparePlayerChallenge(draft);
    expect(result.kind).toBe('solved');
    if (result.kind !== 'solved') throw Error('Expected a solved reference');
    const { challenge } = result;
    expect(challenge.level).toEqual({
      title: 'Catch',
      description: 'Catch the ball.',
      parts: draft.level.parts,
      goals: draft.level.goals,
      budget: 1,
      inventory: { beam: 1 },
    });
    expect(parsePlayerChallenge(JSON.stringify(challenge))).toEqual(challenge);
    expect(challenge.maxTicks).toBe(900);
    expect(challenge.schemaVersion).toBe(1);
    expect(challenge.kind).toBe('kinetic-player-challenge');
    expect(JSON.stringify(challenge)).not.toContain('Secret solution');
    expect(JSON.stringify(challenge)).not.toContain('solution-1');
    expect(Object.hasOwn(challenge, 'solution')).toBe(false);
    expect(draft).toEqual(before);
  });

  it('never packages a trivial or unsolved puzzle', async () => {
    expect(await preparePlayerChallenge(fixture(480, 100))).toEqual({ kind: 'trivial' });
    expect(await preparePlayerChallenge(fixture(900))).toEqual({ kind: 'unsolved' });
  });

  it('rejects forged metadata and respects cancellation', async () => {
    await expect(preparePlayerChallenge({ ...fixture(), verified: true })).rejects.toThrow(
      'Invalid or unsupported private delivery mission.',
    );
    const controller = new AbortController();
    controller.abort();
    await expect(preparePlayerChallenge(fixture(), controller.signal)).rejects.toThrow('This operation was aborted');
  });
});

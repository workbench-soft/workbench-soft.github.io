import { describe, expect, it } from 'vitest';
import { REPLAY_ENGINE } from './machine-checkpoint.ts';
import { parsePlayerChallenge } from './machine-custom-player-import.ts';
import { runPlayerAttempt } from './machine-custom-player-attempt.ts';
import { playerDesign } from './machine-custom-player-design.ts';
import { part } from './machine-puzzle-builder.ts';
import type { PlayerChallenge } from './machine-custom-player.ts';

function fixture(): PlayerChallenge {
  return {
    schemaVersion: 1,
    kind: 'kinetic-player-challenge',
    engine: REPLAY_ENGINE,
    maxTicks: 900,
    level: {
      title: 'Catch',
      description: 'Catch the ball.',
      parts: [part('challenge-0', 'ball', 480, 100)],
      goals: [{ kind: 'deliver', id: 'challenge-0', x: 480, y: 270, maxSpeed: 35 }],
      budget: 1,
      inventory: { beam: 1 },
    },
  };
}

const parse = (value: unknown) => parsePlayerChallenge(JSON.stringify(value));

describe('Local custom mission player', () => {
  it('rejects untrusted payloads, private reference data and inconsistent stock', () => {
    const input = fixture();
    expect(parse(input)).toEqual(input);
    expect(() => parse({ ...input, solution: [] })).toThrow('custom-error:file');
    expect(() => parse({ ...input, engine: 'old' })).toThrow('custom-error:file');
    expect(() => parse({ ...input, level: { ...input.level, budget: 2 } })).toThrow('custom-error:file');
    expect(() => parse({ ...input, level: { ...input.level, inventory: { ball: 0 } } })).toThrow('custom-error:file');
    expect(() => parse({ ...input, level: { ...input.level, goals: [{ ...input.level.goals[0], x: 9000 }] } })).toThrow(
      'custom-error:file',
    );
    expect(() => parsePlayerChallenge('{')).toThrow('custom-error:file');
    expect(() => parsePlayerChallenge(' '.repeat(256 * 1024 + 1))).toThrow('custom-error:tooLarge');
  });

  it('preserves locked parts and rejects budget, type and ID violations', () => {
    const input = fixture();
    const beam = part('player-0', 'beam', 480, 300);
    expect(playerDesign(input, [beam]).parts).toEqual([...input.level.parts, beam]);
    expect(() => playerDesign(input, [beam, part('player-1', 'beam', 480, 300)])).toThrow('custom-error:budgetSpent');
    expect(() => playerDesign(input, [part('player-0', 'ball', 480, 300)])).toThrow('custom-error:partStock');
    expect(() => playerDesign(input, [part('challenge-0', 'beam', 480, 300)])).toThrow('custom-error:part');
    expect(() => playerDesign(input, [part('challenge-1', 'beam', 480, 300)])).toThrow('custom-error:part');
    expect(input.level.parts).toEqual([part('challenge-0', 'ball', 480, 100)]);
  });

  it('uses real physics for a win, rejects trivial input, and retains the blueprint on retry', async () => {
    const input = fixture();
    const before = structuredClone(input);
    expect(await runPlayerAttempt(input, [])).toEqual({ kind: 'unsolved' });
    expect(await runPlayerAttempt(input, [part('player-0', 'beam', 480, 300)])).toMatchObject({ kind: 'solved' });
    input.level.goals[0].y = 100;
    expect(await runPlayerAttempt(input, [])).toEqual({ kind: 'trivial' });
    expect(before.level.parts).toEqual(input.level.parts);
    const controller = new AbortController();
    controller.abort();
    await expect(runPlayerAttempt(input, [], controller.signal)).rejects.toThrow('This operation was aborted');
  });
});

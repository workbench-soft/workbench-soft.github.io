import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { COMBINED_DEVICE_MISSIONS } from './machine-combined-device-missions.ts';
import { verifyReference } from './machine-reference-verification.ts';

describe('W03 combined catalogue devices', () => {
  it.each(COMBINED_DEVICE_MISSIONS)('completes the reference for $level.title', async (puzzle) => {
    const id = authoredId(AUTHORED.indexOf(puzzle));
    const result = await verifyReference(id, puzzle, 240);
    expect({ won: result.won, goals: result.completedGoals.length, truncated: result.traceTruncated }).toEqual({
      won: true,
      goals: puzzle.level.goals.length,
      truncated: false,
    });
  });

  it('rejects a conveyor connected directly to the optical beam', async () => {
    const puzzle = COMBINED_DEVICE_MISSIONS[0];
    const id = authoredId(AUTHORED.indexOf(puzzle));
    const bypass = { ...puzzle, solutionWires: [['challenge-beam', 'solution-conveyor']] } satisfies typeof puzzle;
    expect((await verifyReference(id, bypass, 240)).won).toBe(false);
  });

  it('rejects a basket without the sorting gate', async () => {
    const puzzle = COMBINED_DEVICE_MISSIONS[1];
    const id = authoredId(AUTHORED.indexOf(puzzle));
    const bypass = { ...puzzle, solution: puzzle.solution.filter(({ kind }) => kind === 'paddedBasket') };
    expect((await verifyReference(id, bypass, 240)).won).toBe(false);
  });
});

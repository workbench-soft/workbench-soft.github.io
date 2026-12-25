import { describe, expect, it } from 'vitest';
import { WALLED3D_BLAST_MISSIONS } from './missions.ts';
import { idOf, outcome } from './outcome.ts';
import { refusedOffsets } from './tolerance.ts';

const brick = WALLED3D_BLAST_MISSIONS[0]!;
const [nitro] = brick.solution;

describe('Through the brick: a gap in the lane of the ball', () => {
  it('wins with the reference, also 8 units or 5 degrees off, and from another height', async () => {
    expect(idOf(brick)).toBe(-470);
    expect(await outcome(brick, brick.solution)).toBe('won');
    expect(await refusedOffsets(brick)).toEqual([]);
    expect(await outcome(brick, [{ ...nitro!, y: 420 }])).toBe('won');
  });

  it('loses without the nitro and when it falls in the middle of the scene', async () => {
    expect(await outcome(brick, [])).toBe('lost');
    for (const z of [0, -30]) expect(await outcome(brick, [{ ...nitro!, z }])).toBe('lost');
  });
});

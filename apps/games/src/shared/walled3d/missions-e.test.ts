import { describe, expect, it } from 'vitest';
import { WALLED3D_LATE_MISSIONS } from './missions.ts';
import { idOf, outcome } from './outcome.ts';

const brick = WALLED3D_LATE_MISSIONS.at(-1)!;
const [nitro] = brick.solution;

describe('Through the brick: a gap in the lane of the ball', () => {
  it('wins with the reference, nudged 4 px along any axis, and from another height', async () => {
    expect(idOf(brick)).toBe(-469);
    expect(await outcome(brick, brick.solution)).toBe('won');
    for (const key of ['x', 'y', 'z'] as const)
      for (const by of [4, -4])
        expect([key, by, await outcome(brick, [{ ...nitro!, [key]: nitro![key]! + by }])]).toEqual([key, by, 'won']);
    expect(await outcome(brick, [{ ...nitro!, y: 420 }])).toBe('won');
  });

  it('loses without the nitro and when it falls in the middle of the scene', async () => {
    expect(await outcome(brick, [])).toBe('lost');
    for (const z of [0, -30]) expect(await outcome(brick, [{ ...nitro!, z }])).toBe('lost');
  });
});

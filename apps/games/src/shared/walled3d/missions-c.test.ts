import { describe, expect, it } from 'vitest';
import { LANGS } from '../langs.ts';
import { WALLED3D_FINAL } from './builder.ts';
import { chuteThrough } from './missions-c.ts';
import { WALLED3D_LATE_MISSIONS } from './missions.ts';
import { idOf, outcome } from './outcome.ts';

const [behind] = WALLED3D_LATE_MISSIONS;
const [chute] = behind.solution;

describe('Behind the block: a mission for the drawn chute', () => {
  it('follows every published mission ID', () => {
    expect(idOf(behind)).toBe(-466);
    expect([behind.metadata.chapter, behind.level.space, behind.level.inventory]).toEqual([
      11,
      'spatial',
      { drawnChute: 1 },
    ]);
  });

  it('wins with the reference, also nudged 4 px along any axis', async () => {
    expect(await outcome(behind, behind.solution)).toBe('won');
    for (const key of ['x', 'y', 'z'] as const)
      for (const by of [4, -4]) expect(await outcome(behind, [{ ...chute, [key]: chute[key]! + by }])).toBe('won');
  });

  it('loses without a chute and with one that never turns', async () => {
    expect(await outcome(behind, [])).toBe('lost');
    expect(await outcome(behind, [chuteThrough('flat', [[100, 200, 0], [480, 270, 0]])])).toBe('lost'); // prettier-ignore
  });

  it('refuses the straight line through the block and a track under no headroom', async () => {
    const straight = chuteThrough('straight', [[100, 200, 0], [460, 560, -440]]); // prettier-ignore
    const high = chuteThrough('high', [[100, 200, 0], [480, 240, 0], [480, 260, -260]]); // prettier-ignore
    expect(await outcome(behind, [straight])).toBe('refused');
    expect(await outcome(behind, [high])).toBe('refused');
  });

  it('names the points of the reference in the construction hint of every language', () => {
    const finals = WALLED3D_FINAL.get(behind.level)!;
    expect(finals).toHaveLength(LANGS.length);
    for (const line of finals) expect(line).toContain('X 480, Y 350, Z -260');
  });
});

import { describe, expect, it } from 'vitest';
import { chuteThrough } from './missions-c.ts';
import { WALLED3D_LATE_MISSIONS } from './missions.ts';
import { idOf, outcome } from './outcome.ts';
import { refusedOffsets } from './tolerance.ts';

const [, cross, belt] = WALLED3D_LATE_MISSIONS;
/** Two straight chutes on the crossing lines, each from its start height to its end height. */
const pair = (brass: [number, number], steel: [number, number]) => [
  chuteThrough('a', [[160, brass[0], -220], [590, brass[1], 120]]), // prettier-ignore
  chuteThrough('b', [[160, steel[0], 220], [590, steel[1], -120]]), // prettier-ignore
];

describe('Over and under: two chutes that cross', () => {
  it('wins with the reference, also with either chute 8 units or 5 degrees off', async () => {
    expect(idOf(cross)).toBe(-467);
    expect(await outcome(cross, cross.solution)).toBe('won');
    expect(await refusedOffsets(cross)).toEqual([]);
  });

  it('wins with either chute on top, and loses when both run at one height', async () => {
    expect(await outcome(cross, pair([260, 570], [170, 450]))).toBe('won');
    expect(await outcome(cross, pair([170, 480], [170, 480]))).toBe('lost');
    expect(await outcome(cross, pair([170, 560], [170, 560]))).toBe('lost');
  });

  it('loses without parts and with only one of the chutes', async () => {
    expect(await outcome(cross, [])).toBe('lost');
    for (const chute of cross.solution) expect(await outcome(cross, [chute])).toBe('lost');
  });
});

describe('Belt behind the wall: a drive in one depth plane', () => {
  const [wheel] = belt.solution;

  it('wins from the niche and from another place in the same plane', async () => {
    expect(idOf(belt)).toBe(-468);
    expect(await outcome(belt, belt.solution)).toBe('won');
    expect(await outcome(belt, [{ ...wheel, x: 500, y: 200 }])).toBe('won');
    // The niche seats a wheel dropped a little off, in depth and turn as well.
    expect(await refusedOffsets(belt)).toEqual([]);
  });

  it('refuses the belt from any other depth', async () => {
    for (const z of [0, -60, -190]) expect(await outcome(belt, [{ ...wheel, x: 500, y: 200, z }])).toBe('refused');
  });

  it('keeps the door shut without a wheel and without the belt', async () => {
    const loose = { ...belt, solutionWires: [] };
    expect(await outcome(loose, [])).toBe('lost');
    expect(await outcome(loose, belt.solution)).toBe('lost');
  });
});

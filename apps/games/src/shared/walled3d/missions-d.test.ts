import { describe, expect, it } from 'vitest';
import type { CuratedMission } from '../machine-curated-types.ts';
import { chuteThrough } from './missions-c.ts';
import { WALLED3D_LATE_MISSIONS } from './missions.ts';
import { idOf, outcome } from './outcome.ts';

const [, cross, belt] = WALLED3D_LATE_MISSIONS;
/** Two straight chutes on the crossing lines, each from its start height to its end height. */
const pair = (brass: [number, number], steel: [number, number]) => [
  chuteThrough('a', [[160, brass[0], -220], [590, brass[1], 120]]), // prettier-ignore
  chuteThrough('b', [[160, steel[0], 220], [590, steel[1], -120]]), // prettier-ignore
];
const nudged = ({ solution }: CuratedMission, index: number, key: 'x' | 'y' | 'z', by: number) =>
  solution.map((part, i) => (i === index ? { ...part, [key]: part[key]! + by } : part));

describe('Over and under: two chutes that cross', () => {
  it('wins with the reference, also with either chute nudged 4 px along any axis', async () => {
    expect(idOf(cross)).toBe(-467);
    expect(await outcome(cross, cross.solution)).toBe('won');
    for (const index of [0, 1])
      for (const key of ['x', 'y', 'z'] as const)
        for (const by of [4, -4]) expect([index, key, by, await outcome(cross, nudged(cross, index, key, by))]).toEqual([index, key, by, 'won']); // prettier-ignore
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

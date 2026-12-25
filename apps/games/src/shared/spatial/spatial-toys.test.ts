import { beforeAll, describe, expect, it } from 'vitest';
import { bodies, type Body, type Kind, type Part } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { at, bothWorlds, intoDepth } from './spatial-parity.ts';
import { positionHash, restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const floor = at('floor', 'longBeam', 480, 335);
const toy = (kind: Kind, more: Part[] = []) => ({ parts: [floor, at('toy', kind, 420, 290), ...more], links: [] });
const cheese = (x: number) => [at('bait', 'toyCheese', x, 306)];
const find = (live: Body[], id: string) => live.find((part) => part.id === id) as Body & { z: number };

const along = (kind: Kind, more: Part[] = []) => bothWorlds(toy(kind, more), 45)('toy').deep.along;

describe('wheeled toys in depth', () => {
  it.each(['toyRoadster', 'toyHauler', 'toyReverseCart', 'sprintWindup', 'touringWindup', 'cargoWindup'] as const)(
    'drives %s like in 2D, upright and straight',
    (kind) => {
      const { flat, deep } = bothWorlds(toy(kind), 40)('toy');
      expect(Math.abs(deep.along - flat.along)).toBeLessThan(5);
      expect(Math.abs(deep.y - flat.y)).toBeLessThan(2);
      const { parts } = intoDepth(toy(kind));
      const live = bodies({ space: 'spatial', parts, links: [] });
      for (let tick = 0; tick < 60; tick++) stepSpatial(live, []);
      expect(Math.abs(find(live, 'toy').x)).toBeLessThan(1);
    },
  );

  it('sends a mouse to cheese ahead of it and within its reach only', () => {
    expect(Math.abs(along('baitMouse') - 420)).toBeLessThan(1);
    expect(along('baitMouse', cheese(350))).toBeLessThan(425);
    expect(Math.abs(along('baitMouse', cheese(625)) - 420)).toBeLessThan(1);
    expect(along('baitMouse', cheese(540))).toBeGreaterThan(440);
    expect(along('scoutMouse', cheese(625))).toBeGreaterThan(440);
  });

  it('drives on the same after a snapshot', () => {
    const live = bodies({ space: 'spatial', parts: intoDepth(toy('toyRoadster')).parts, links: [] });
    for (let tick = 0; tick < 30; tick++) stepSpatial(live, []);
    const saved = takeSpatialSnapshot(live);
    const run = () => {
      for (let tick = 0; tick < 30; tick++) stepSpatial(live, []);
      return positionHash(live);
    };
    const first = run();
    restoreSpatialSnapshot(live, saved);
    expect(run()).toBe(first);
  });
});

describe('toys on their own', () => {
  it('coasts once the clockwork runs out', () => {
    const live = bodies({ space: 'spatial', parts: intoDepth(toy('sprintWindup')).parts, links: [] });
    const speeds: number[] = [];
    let before = 420;
    for (let tick = 0; tick < 100; tick++) {
      stepSpatial(live, []);
      speeds.push(find(live, 'toy').z - before);
      before = find(live, 'toy').z;
    }
    expect(speeds[80]).toBeGreaterThan(1.5);
    expect(speeds[99]!).toBeCloseTo(speeds[92]!, 1);
  });
});

describe('spring jumpers and the treadmill in depth', () => {
  it.each(['springJumper', 'cargoJumper'] as const)('lets %s hop off the floor like in 2D', (kind) => {
    const heights = [40, 50, 60].map((ticks) => bothWorlds(toy(kind), ticks)('toy'));
    for (const { flat, deep } of heights) expect(Math.abs(deep.y - flat.y)).toBeLessThan(6);
    expect(Math.min(...heights.map(({ deep }) => deep.y))).toBeLessThan(290);
  });

  it('keeps a cart running on the drum, which turns under it', () => {
    const { parts } = intoDepth({
      parts: [at('drum', 'drumTreadmill', 400, 300), at('cart', 'toyRoadster', 400, 208)],
      links: [],
    });
    const live = bodies({ space: 'spatial', parts, links: [] });
    let least = Infinity;
    for (let tick = 0; tick < 240; tick++) {
      const before = find(live, 'drum').q!.slice();
      stepSpatial(live, []);
      const after = find(live, 'drum').q!;
      if (tick > 120) least = Math.min(least, Math.hypot(...after.map((v, i) => v - before[i]!)));
    }
    expect(least).toBeGreaterThan(0.005);
    expect(Math.abs(find(live, 'cart').z - 400)).toBeLessThan(60);
    expect(Math.abs(find(live, 'cart').x)).toBeLessThan(4);
    expect(find(live, 'cart').y).toBeLessThan(230);
    // It stays level: a light cart must not rear up on its tail.
    expect(find(live, 'cart').y).toBeGreaterThan(212);
  });
});

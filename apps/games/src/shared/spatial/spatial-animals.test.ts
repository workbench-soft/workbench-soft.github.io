import { beforeAll, describe, expect, it } from 'vitest';
import { hasState, markState } from '../machine-part-state.ts';
import { bodies, type Body, type Link, type Part } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { at, intoDepth, wire } from './spatial-parity.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const floor = (count: number) =>
  Array.from({ length: count }, (_, i) => at('floor' + i, 'longBeam', 115 + i * 230, 420));

/** Runs a flat scene turned a quarter into depth; `z` is then the way along the floor. */
function deep(parts: Part[], ticks: number, links: Link[] = [], before?: (live: Body[]) => void) {
  const design = intoDepth({ parts, links });
  expect(spatialDesignIssue(design)).toBeUndefined();
  const live = bodies(design);
  before?.(live);
  for (let tick = 0; tick < ticks; tick++) stepSpatial(live, links);
  return live;
}
const z = (live: Body[], id: string) => (live.find((part) => part.id === id) as Body & { z: number }).z;

describe('G06 animals in depth', () => {
  it('runs the mouse to cheese it sees, and not past a wall that hides it', () => {
    const scene = [...floor(3), at('mouse', 'mouse', 150, 402), at('cheese', 'toyCheese', 480, 398)];
    expect(z(deep(scene, 300), 'mouse')).toBeGreaterThan(400);
    expect(z(deep([...scene, at('wall', 'wall', 300, 345)], 300), 'mouse')).toBeCloseTo(150, -1);
  });

  it('lets the cat catch the mouse in the open, but not through a gap only the mouse fits', () => {
    const chase = [...floor(4), at('cat', 'cat', 60, 394), at('mouse', 'mouse', 250, 402)];
    expect(hasState(deep(chase, 600), 'mouse', 'hit')).toBe(true);
    const hole = deep([...chase, at('gap', 'shortBeam', 420, 381)], 600);
    expect([hasState(hole, 'mouse', 'hit'), z(hole, 'mouse') > 700, z(hole, 'cat') < 400]).toEqual([false, true, true]);
  });

  it('scares the cat away from a fast object', () => {
    const scene = [...floor(3), at('cat', 'cat', 300, 394), at('mouse', 'mouse', 450, 402)];
    const calm = z(deep(scene, 40), 'cat');
    expect(calm).toBeGreaterThan(300);
    expect(z(deep([...scene, at('ball', 'steel', 380, 300)], 40), 'cat')).toBeLessThan(calm);
  });

  it('walks the cat to a can the powered opener opens, and to a broken aquarium', () => {
    const scene = [...floor(3), at('cat', 'cat', 150, 394), at('can', 'foodCan', 520, 398)];
    const power = [at('socket', 'manualSwitch', 640, 300, 0, { switchOn: true }), at('opener', 'canOpener', 520, 360)];
    const fed = deep([...scene, ...power], 400, [wire('socket', 'opener')]);
    expect([hasState(fed, 'can', 'on'), z(fed, 'cat') > 420]).toEqual([true, true]);
    expect(z(deep([...scene, ...power], 400), 'cat')).toBeCloseTo(150, -1);
    const tank = [...floor(3), at('cat', 'cat', 150, 394), at('tank', 'aquarium', 520, 379)];
    expect(
      z(
        deep(tank, 400, [], (live) => markState(live, 'tank', 'broken')),
        'cat',
      ),
    ).toBeGreaterThan(400);
  });

  it('walks the pedestrian back from a wall, and sits it down after a long fall', () => {
    const walk = [...floor(2), at('man', 'pedestrian', 100, 383), at('wall', 'wall', 300, 345)];
    expect(z(deep(walk, 600), 'man')).toBeLessThan(220);
    const [fall, stroll] = [-200, 383].map((y) => z(deep([...floor(3), at('man', 'pedestrian', 300, y)], 200), 'man'));
    expect(fall).toBeLessThan(stroll!);
  });

  it('runs across a floor to cheese at another depth and faces it', () => {
    const parts = [0, 1, 2, 3, 4, 5].map((i) => at('floor' + i, 'longBeam', 400, 420, 0, { z: i * 15 }));
    const live = bodies({
      space: 'spatial',
      parts: [...parts, at('mouse', 'mouse', 320, 402, 0, { z: 5 }), at('cheese', 'toyCheese', 470, 398, 0, { z: 70 })],
      links: [],
    });
    for (let tick = 0; tick < 200; tick++) stepSpatial(live);
    const mouse = live.find(({ id }) => id === 'mouse')!;
    expect([mouse.x > 400, z(live, 'mouse') > 30]).toEqual([true, true]);
    const [, y, , w] = mouse.q!;
    expect(-2 * Math.atan2(y, w)).toBeCloseTo(Math.atan2(65, 150), 0);
  });
});

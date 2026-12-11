import { describe, expect, it } from 'vitest';
import { bodies, type Link, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { hasState, markState } from './machine-part-state.ts';
import { physicalSpecError } from './machine-physical-parameters.ts';
import { ANIMAL_PARTS } from './machine-animal-catalog.ts';
import { animalProfileError, type AnimalProfile } from './machine-animal-profile.ts';

const at = (id: string, kind: Part['kind'], x: number, y: number, a = 0): Part => ({ id, kind, x, y, a });
const floor = (count: number) =>
  Array.from({ length: count }, (_, i) => at('floor' + i, 'longBeam', 115 + i * 230, 420));
const wire = (from: string, to: string): Link => ({ id: from + '-' + to, from, to, length: 100, type: 'wire' });

function run(parts: Part[], ticks: number, links: Link[] = [], before?: (items: Part[]) => void) {
  const items = bodies({ parts, links });
  before?.(items);
  for (let tick = 0; tick < ticks; tick++) step(items, links);
  return items;
}
const x = (items: Part[], id: string) => items.find((part) => part.id === id)!.x;

describe('G06 animals', () => {
  it('keeps every animal part inside its physical and behaviour bounds', () => {
    for (const spec of Object.values(ANIMAL_PARTS)) expect(physicalSpecError(spec)).toBeUndefined();
    const profiles: AnimalProfile[] = Object.values(ANIMAL_PARTS).flatMap((spec) =>
      'animal' in spec && spec.animal ? [spec.animal] : [],
    );
    expect(profiles.map(animalProfileError).filter(Boolean)).toEqual([]);
    const cat = { mode: 'cat', speed: 3, sight: 420, pounce: 90, scare: 4, fleeTicks: 0 } as const;
    expect(animalProfileError(cat)).toBe('cat flee ticks');
  });

  it('runs the mouse to cheese it sees, and not past a wall that hides it', () => {
    const mouse = at('mouse', 'mouse', 150, 402);
    const cheese = at('cheese', 'toyCheese', 480, 398);
    expect(x(run([...floor(3), mouse, cheese], 300), 'mouse')).toBeGreaterThan(400);
    expect(x(run([...floor(3), mouse, cheese, at('wall', 'wall', 300, 345)], 300), 'mouse')).toBeCloseTo(150, -1);
  });

  it('lets the cat catch the mouse in the open, but not through a gap only the mouse fits', () => {
    const chase = [...floor(4), at('cat', 'cat', 60, 394), at('mouse', 'mouse', 250, 402)];
    expect(hasState(run(chase, 600), 'mouse', 'hit')).toBe(true);
    const hole = run([...chase, at('gap', 'shortBeam', 420, 381)], 600);
    expect([hasState(hole, 'mouse', 'hit'), x(hole, 'mouse') > 700, x(hole, 'cat') < 400]).toEqual([false, true, true]);
  });

  it('scares the cat away from a fast object', () => {
    const scene = [...floor(3), at('cat', 'cat', 300, 394), at('mouse', 'mouse', 450, 402)];
    const calm = run(scene, 40);
    const thrown = run([...scene, at('ball', 'steel', 380, 300)], 40, [], (items) => {
      (items.find((part) => part.id === 'ball') as Part & { vx?: number }).vx = 0;
    });
    expect(x(calm, 'cat')).toBeGreaterThan(300);
    expect(x(thrown, 'cat')).toBeLessThan(x(calm, 'cat'));
  });

  it('walks the cat to a can the powered opener opens, and to a broken aquarium', () => {
    const scene = [...floor(3), at('cat', 'cat', 150, 394), at('can', 'foodCan', 520, 398)];
    const socket = { ...at('socket', 'wallSocket', 640, 300), switchOn: true };
    const fed = run([...scene, socket, at('opener', 'canOpener', 520, 360)], 400, [wire('socket', 'opener')]);
    expect([hasState(fed, 'can', 'on'), x(fed, 'cat') > 420]).toEqual([true, true]);
    expect(x(run([...scene, socket, at('opener', 'canOpener', 520, 360)], 400), 'cat')).toBeCloseTo(150, -1);
    const tank = [...floor(3), at('cat', 'cat', 150, 394), at('tank', 'aquarium', 520, 379)];
    const lured = run(tank, 400, [], (items) => markState(items, 'tank', 'broken'));
    expect(x(lured, 'cat')).toBeGreaterThan(400);
  });

  it('walks the pedestrian back from a wall, and sits it down after a long fall', () => {
    const walk = run([...floor(2), at('man', 'pedestrian', 100, 383), at('wall', 'wall', 300, 345)], 600);
    expect(x(walk, 'man')).toBeLessThan(220);
    const fall = run([...floor(3), at('man', 'pedestrian', 300, -200)], 200);
    const stroll = run([...floor(3), at('man', 'pedestrian', 300, 383)], 200);
    expect(x(fall, 'man')).toBeLessThan(x(stroll, 'man'));
  });
});

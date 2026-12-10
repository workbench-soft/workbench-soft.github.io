import { describe, expect, it } from 'vitest';
import { bodies, type Link, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { hasState } from './machine-part-state.ts';

const at = (id: string, kind: Part['kind'], x: number, y: number): Part => ({ id, kind, x, y, a: 0 });
const link = (from: string, to: string, type: Link['type'], length = 100): Link => ({
  id: from + to,
  from,
  to,
  type,
  length,
});
function run(parts: Part[], links: Link[], ticks = 300) {
  const items = bodies({ parts, links });
  for (let tick = 0; tick < ticks; tick++) step(items, links);
  return items;
}
const x = (items: Part[], id: string) => items.find((part) => part.id === id)!.x;
const y = (items: Part[], id: string) => items.find((part) => part.id === id)!.y;

const bike = [
  at('monkey', 'monkeyBike', 240, 300),
  at('fan', 'beltFan', 430, 303),
  at('stand', 'shortBeam', 120, 365),
  at('shelf', 'shortBeam', 520, 330),
  at('cargo', 'cork', 520, 303),
  at('floor', 'longBeam', 640, 420),
];
const belt = link('monkey', 'fan', 'belt');

describe('G06 monkey bike, curtain and lizard', () => {
  it('pedals only while the monkey sees a banana', () => {
    const fed = run([...bike, at('banana', 'banana', 120, 350)], [belt]);
    expect([hasState(fed, 'monkey', 'on'), x(fed, 'cargo') > 600]).toEqual([true, true]);
    expect(x(run(bike, [belt]), 'cargo')).toBeCloseTo(520, 0);
  });

  it('opens the curtain on a rope jerk, so the monkey sees the banana behind it', () => {
    const hidden = [...bike, at('banana', 'banana', 120, 350), at('curtain', 'curtain', 180, 320)];
    expect(x(run(hidden, [belt]), 'cargo')).toBeCloseTo(520, 0);
    const weight = at('weight', 'steel', 180, 440);
    const jerked = run([...hidden, weight], [belt, link('curtain', 'weight', 'rope', 160)]);
    expect([hasState(jerked, 'curtain', 'on'), x(jerked, 'cargo') > 600]).toEqual([true, true]);
    const taut = run([...hidden, weight], [belt, link('curtain', 'weight', 'rope', 121)]);
    expect(hasState(taut, 'curtain', 'on')).toBe(false);
  });

  it('lets the lizard flick a resting ball up and forward, but only one in front of it', () => {
    const scene = [at('floor', 'longBeam', 300, 420), at('ball', 'ball', 300, 397)];
    const tossed = run([...scene, at('lizard', 'lizard', 262, 403)], [], 30);
    expect([y(tossed, 'ball') < 330, x(tossed, 'ball') > 360]).toEqual([true, true]);
    const behind = run([...scene, { ...at('lizard', 'lizard', 338, 403), flip: false }], [], 30);
    expect(y(behind, 'ball')).toBeGreaterThan(380);
  });
});

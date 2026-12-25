import { beforeAll, describe, expect, it } from 'vitest';
import { hasState } from '../machine-part-state.ts';
import { bodies, type Body, type Link, type Part } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { at, intoDepth } from './spatial-parity.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const link = (from: string, to: string, type: Link['type'], length: number): Link => ({
  id: from + to,
  from,
  to,
  type,
  length,
});
function deep(parts: Part[], links: Link[], ticks = 300) {
  const live = bodies(intoDepth({ parts, links }));
  for (let tick = 0; tick < ticks; tick++) stepSpatial(live, links);
  return live;
}
const find = (live: Body[], id: string) => live.find((part) => part.id === id) as Body & { z: number };

const bike = [
  at('monkey', 'monkeyBike', 240, 300),
  at('fan', 'beltFan', 430, 303),
  at('stand', 'shortBeam', 120, 365),
  at('shelf', 'shortBeam', 520, 330),
  at('cargo', 'cork', 520, 303),
  at('floor', 'longBeam', 640, 420),
];
const belt = link('monkey', 'fan', 'belt', 190);
const banana = at('banana', 'banana', 120, 350);

describe('G06 monkey bike, curtain and lizard in depth', () => {
  it('pedals only while the monkey sees a banana', () => {
    const fed = deep([...bike, banana], [belt]);
    expect([hasState(fed, 'monkey', 'on'), find(fed, 'cargo').z > 600]).toEqual([true, true]);
    expect(find(deep(bike, [belt]), 'cargo').z).toBeCloseTo(520, 0);
  });

  it('opens the curtain on a rope jerk, so the monkey sees the banana behind it', () => {
    const hidden = [...bike, banana, at('curtain', 'curtain', 180, 320)];
    expect(find(deep(hidden, [belt]), 'cargo').z).toBeCloseTo(520, 0);
    const weight = at('weight', 'steel', 180, 440);
    const jerked = deep([...hidden, weight], [belt, link('curtain', 'weight', 'rope', 160)]);
    expect([hasState(jerked, 'curtain', 'on'), find(jerked, 'cargo').z > 600]).toEqual([true, true]);
    const taut = deep([...hidden, weight], [belt, link('curtain', 'weight', 'rope', 121)]);
    expect(hasState(taut, 'curtain', 'on')).toBe(false);
  });

  it('lets the lizard flick a resting ball up and forward, but only one in front of it', () => {
    const scene = [at('floor', 'longBeam', 300, 420), at('ball', 'ball', 300, 397)];
    const tossed = find(deep([...scene, at('lizard', 'lizard', 262, 403)], [], 30), 'ball');
    expect([tossed.y < 330, tossed.z > 360]).toEqual([true, true]);
    expect(find(deep([...scene, at('lizard', 'lizard', 338, 403)], [], 30), 'ball').y).toBeGreaterThan(380);
  });
});

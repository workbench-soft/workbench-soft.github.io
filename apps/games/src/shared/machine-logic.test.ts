import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Kind } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { activeSignals, signalPath } from './machine-signals.ts';
import { LOGIC } from './machine-authored-logic.ts';
import { reached, levelBlueprint } from './machine-levels.ts';
import { contacted } from './machine-contacts.ts';
import { part } from './machine-puzzle-builder.ts';

function setup(kind: Kind, a: boolean, b: boolean) {
  const design: Blueprint = {
    parts: [
      part('a', 'sensor', 100, 130),
      part('b', 'sensor', 230, 130),
      part('gate', kind, 170, 220),
      part('wheel', 'switchedWheel', 550, 200),
    ],
    links: [],
  };
  if (a) design.parts.push(part('ball-a', 'ball', 100, 80));
  if (b) design.parts.push(part('ball-b', 'ball', 230, 80));
  for (const [from, to] of [
    ['a', 'gate'],
    ['b', 'gate'],
    ['gate', 'wheel'],
  ])
    if (!applyEdit(design, -1, { t: 'link', from, to })) throw Error('Invalid wire');
  const live = bodies(design);
  for (let tick = 0; tick < 90; tick++) step(live, design.links);
  return { live, design };
}

describe('Latched logic gates', () => {
  it.each([
    ['andGate', false, false, false],
    ['andGate', true, false, false],
    ['andGate', false, true, false],
    ['andGate', true, true, true],
    ['orGate', false, false, false],
    ['orGate', true, false, true],
    ['orGate', false, true, true],
    ['orGate', true, true, true],
  ] as const)('%s with %s and %s outputs %s', (kind, a, b, expected) => {
    const { live } = setup(kind, a, b);
    expect(activeSignals(live).includes('wheel')).toBe(expected);
    expect(live[3].spin).toBeCloseTo(expected ? -2.4 : 0);
  });
  it('accepts the alternate OR sensor but rejects bypassing the gate', () => {
    const puzzle = LOGIC[1];
    const index = -18;
    const design = levelBlueprint(index);
    for (const piece of puzzle.solution) {
      if (!applyEdit(design, index, { t: 'put', part: piece })) throw Error('Invalid part');
    }
    expect(applyEdit(design, index, { t: 'link', from: 'challenge-sensor-b', to: 'solution-or' })).toBe(true);
    expect(applyEdit(design, index, { t: 'link', from: 'solution-or', to: 'solution-fan' })).toBe(true);
    const live = bodies(design);
    let won = false;
    for (let i = 0; i < 600; i++) {
      step(live, design.links);
      if (reached(index, live, (id, kind) => contacted(live, id, kind))) {
        won = true;
        break;
      }
    }
    expect(won).toBe(true);
    design.links = [];
    expect(applyEdit(design, index, { t: 'link', from: 'challenge-sensor-b', to: 'solution-fan' })).toBe(true);
    const bypass = bodies(design);
    for (let i = 0; i < 600; i++) {
      step(bypass, design.links);
      if (reached(index, bypass, (id, kind) => contacted(bypass, id, kind))) throw Error('Gate bypass wins');
    }
  });
  it('tracks both AND inputs and rejects a third incoming wire', () => {
    const { live, design } = setup('andGate', true, true);
    expect(signalPath(live, live[3]).map((p) => p.id)).toEqual(['a', 'b', 'gate']);
    design.parts.push(part('c', 'sensor', 50, 130));
    expect(applyEdit(design, -1, { t: 'link', from: 'c', to: 'gate' })).toBe(false);
  });
});

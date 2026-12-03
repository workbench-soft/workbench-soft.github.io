import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Kind } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { activeSignals, signalPath } from './machine-signals.ts';
import { part } from './machine-puzzle-builder.ts';

function run(kind: Kind, a: boolean, b: boolean, complete = true) {
  const design: Blueprint = {
    parts: [
      part('a', 'sensor', 100, 130),
      part('b', 'sensor', 230, 130),
      part('gate', kind, 170, 220),
      part('wheel', 'switchedWheel', 550, 200),
      part('extra', 'sensor', 700, 130),
    ],
    links: [],
  };
  if (a) design.parts.push(part('ball-a', 'ball', 100, 80));
  if (b) design.parts.push(part('ball-b', 'ball', 230, 80));
  const connect = (from: string, to: string) => applyEdit(design, -1, { t: 'link', from, to }, () => from + '-' + to);
  expect(connect('a', 'gate')).toBe(true);
  const second = complete ? connect('b', 'gate') : false;
  const third = complete ? connect('extra', 'gate') : false;
  expect(second).toBe(complete);
  expect(third).toBe(false);
  expect(connect('gate', 'wheel')).toBe(true);
  const live = bodies(design);
  for (let i = 0; i < 90; i++) step(live, design.links);
  return live;
}

describe('Two-input binary gates', () => {
  it.each([
    ['xorGate', false, false, false],
    ['xorGate', false, true, true],
    ['xorGate', true, false, true],
    ['xorGate', true, true, false],
    ['nandGate', false, false, true],
    ['nandGate', false, true, true],
    ['nandGate', true, false, true],
    ['nandGate', true, true, false],
    ['norGate', false, false, true],
    ['norGate', false, true, false],
    ['norGate', true, false, false],
    ['norGate', true, true, false],
  ] as const)('%s (%s, %s) = %s', (kind, a, b, expected) => {
    const live = run(kind, a, b);
    expect(activeSignals(live).includes('wheel')).toBe(expected);
    expect(live[3].spin).toBeCloseTo(expected ? -2.4 : 0);
    expect(signalPath(live, live[3]).map((p) => p.id)).toEqual(expected ? ['a', 'b', 'gate'] : []);
  });
  it.each(['xorGate', 'nandGate', 'norGate'] as const)('%s fails closed with a missing wire', (kind) => {
    for (const a of [false, true]) {
      const live = run(kind, a, false, false);
      expect(activeSignals(live)).not.toContain('gate');
      expect(activeSignals(live)).not.toContain('wheel');
    }
  });
});

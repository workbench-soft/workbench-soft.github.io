import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { activeSignals } from './machine-signals.ts';
import { step } from './machine-physics.ts';
import { replayRun } from './machine-replay.ts';
import { circuitRunIssue } from './machine-circuit-validation.ts';

function circuit(reverse = false): Blueprint {
  const design: Blueprint = {
    parts: [
      part('register', 'tickRegister', 100, 100),
      part('invert', 'notGate', 250, 100),
      part('motor', 'switchedWheel', 500, 100),
    ],
    links: [],
  };
  const connect = (from: string, to: string) =>
    expect(applyEdit(design, -1, { t: 'link', from, to }, () => from + '-' + to)).toBe(true);
  const connections = [
    ['register', 'invert'],
    ['invert', 'register'],
    ['register', 'motor'],
  ];
  for (const [from, to] of reverse ? connections.reverse() : connections) connect(from, to);
  if (reverse) design.parts.reverse();
  return design;
}

describe('Explicit tick-register feedback', () => {
  it.each([false, true])('alternates deterministically regardless of insertion order (%s)', (reverse) => {
    const design = circuit(reverse);
    expect(circuitRunIssue(design, -1)).toBeUndefined();
    const live = bodies(design);
    for (let tick = 1; tick <= 12; tick++) {
      step(live, design.links);
      expect(activeSignals(live).includes('register')).toBe(tick % 2 === 0);
      expect(activeSignals(live).includes('invert')).toBe(tick % 2 === 1);
      expect(activeSignals(live).includes('motor')).toBe(tick % 2 === 0);
    }
    const restored = replayRun(design, -1, 12);
    expect(restored).toEqual(live);
    step(restored, design.links);
    expect(activeSignals(restored)).toEqual(['invert']);
  });

  it('blocks combinational loops at editing and imported-run boundaries', () => {
    const design: Blueprint = {
      parts: [
        part('a', 'notGate', 100, 100),
        part('b', 'notGate', 200, 100),
        part('c', 'notGate', 300, 100),
      ],
      links: [],
    };
    expect(applyEdit(design, -1, { t: 'link', from: 'a', to: 'b' }, () => 'ab')).toBe(true);
    expect(applyEdit(design, -1, { t: 'link', from: 'b', to: 'c' }, () => 'bc')).toBe(true);
    expect(applyEdit(design, -1, { t: 'link', from: 'c', to: 'a' }, () => 'ca')).toBe(false);
    design.links.push({ id: 'ca', from: 'c', to: 'a', length: 0, type: 'wire' });
    expect(circuitRunIssue(design, -1)).toContain('combinational cycle');
  });

  it('rejects excess and duplicate imported wire inputs', () => {
    const design = circuit();
    design.links.push({ ...design.links[0], id: 'duplicate' });
    expect(circuitRunIssue(design, -1)).toContain('invalid or duplicate');
  });
});

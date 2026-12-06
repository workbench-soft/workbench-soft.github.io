import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Kind } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { activeSignals } from './machine-signals.ts';
import { replayRun } from './machine-replay.ts';
import { applySwitchEvent, type RunSwitchEvent } from './machine-run-switch-events.ts';
import { circuitRunIssue } from './machine-circuit-validation.ts';

const gates = ['andGate', 'orGate', 'xorGate', 'nandGate', 'norGate', 'notGate'] as const;
type Gate = (typeof gates)[number];

function reference(kind: Gate, a: boolean, b: boolean): boolean {
  switch (kind) {
    case 'andGate':
      return a && b;
    case 'orGate':
      return a || b;
    case 'xorGate':
      return a !== b;
    case 'nandGate':
      return !(a && b);
    case 'norGate':
      return !(a || b);
    case 'notGate':
      return !a;
  }
}

function generate(seed: number) {
  let state = seed;
  const random = (max: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * max);
  };
  const design: Blueprint = { parts: [], links: [] };
  const put = (kind: Kind) => {
    const i = design.parts.length;
    design.parts.push(part('p' + i, kind, 100 + (i % 5) * 160, 100 + Math.floor(i / 5) * 110));
  };
  for (let i = 0; i < 4; i++) put('manualSwitch');
  const rules: { kind: Gate; a: number; b: number }[] = [];
  for (let i = 4; i < 14; i++) {
    const kind = gates[random(gates.length)];
    const a = random(i);
    const offset = 1 + random(i - 1);
    const b = (a + offset) % i;
    put(kind);
    rules.push({ kind, a, b });
    for (const from of kind === 'notGate' ? [a] : [a, b]) {
      const id = 'p' + from + '-p' + i;
      if (!applyEdit(design, -1, { t: 'link', from: 'p' + from, to: 'p' + i }, () => id))
        throw Error('Generated invalid DAG');
    }
  }
  return { design, rules, random };
}

describe('Seeded electrical DAGs', () => {
  it.each([1, 2, 3, 5, 8, 13, 21, 34, 55, 89])('matches independent truth tables and replay (seed %s)', (seed) => {
    const { design, rules, random } = generate(seed);
    expect(circuitRunIssue(design, -1)).toBeUndefined();
    const reversed = { parts: design.parts.toReversed(), links: design.links.toReversed() };
    const live = bodies(reversed);
    const events: RunSwitchEvent[] = [];
    for (let tick = 0; tick < 16; tick++) {
      const expected = Array.from({ length: 4 }, () => random(2) === 1);
      for (let i = 0; i < 4; i++) {
        const event = { tick, partId: 'p' + i, on: expected[i] };
        events.push(event);
        if (!applySwitchEvent(live, event)) throw Error('Missing source');
      }
      for (const { kind, a, b } of rules) expected.push(reference(kind, expected[a], expected[b]));
      step(live, reversed.links);
      const ids = expected.flatMap((on, i) => (on ? ['p' + i] : [])).toSorted();
      expect(activeSignals(live).toSorted()).toEqual(ids);
      expect(activeSignals(replayRun(design, -1, tick + 1, events)).toSorted()).toEqual(ids);
    }
  });
});

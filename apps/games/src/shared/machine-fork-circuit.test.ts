import { describe, expect, it } from 'vitest';
import type { Blueprint } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { circuitRunIssue } from './machine-circuit-validation.ts';
import { forkRecord } from './machine-fork-design.ts';
import { part } from './machine-puzzle-builder.ts';

const payload = (design: Blueprint) => ({ schemaVersion: 1, catalogVersion: 1, level: -1, design });

function feedback(): Blueprint {
  const design: Blueprint = {
    parts: [
      part('register', 'tickRegister', 100, 100),
      part('not-a', 'notGate', 200, 100),
      part('not-b', 'notGate', 300, 100),
    ],
    links: [],
  };
  for (const [from, to] of [
    ['register', 'not-a'],
    ['not-b', 'register'],
    ['not-a', 'not-b'],
  ])
    expect(applyEdit(design, -1, { t: 'link', from, to }, () => from + '-' + to)).toBe(true);
  return design;
}

function latch(): Blueprint {
  const design: Blueprint = {
    parts: [
      part('reset-switch', 'manualSwitch', 100, 100),
      part('set-switch', 'manualSwitch', 100, 200),
      part('latch', 'setResetLatch', 300, 100),
    ],
    links: [],
  };
  for (const targetPort of ['reset', 'set'] as const) {
    const from = targetPort + '-switch';
    expect(applyEdit(design, -1, { t: 'link', from, to: 'latch', targetPort }, () => targetPort)).toBe(true);
  }
  return design;
}

describe('forked circuit compatibility', () => {
  it.each([false, true])('accepts feedback through an intermediate register (reverse: %s)', (reverse) => {
    const design = feedback();
    if (reverse) design.links.reverse();
    expect(circuitRunIssue(design, -1)).toBeUndefined();
    expect(forkRecord(payload(design))?.design).toEqual(design);
  });

  it('rejects the same feedback loop when no register breaks the cycle', () => {
    const design = feedback();
    design.parts[0].kind = 'notGate';
    expect(circuitRunIssue(design, -1)).toContain('combinational cycle');
    expect(forkRecord(payload(design))).toBeUndefined();
  });

  it('preserves exact named latch ports when RESET was connected first', () => {
    const design = latch();
    expect(circuitRunIssue(design, -1)).toBeUndefined();
    const restored = forkRecord(payload(design));
    expect(restored?.design).toEqual(design);
    expect(restored?.design.links.map((link) => link.targetPort)).toEqual(['reset', 'set']);
  });

  it('rejects duplicate named latch ports without silently assigning a different port', () => {
    const design = latch();
    design.links[1].targetPort = 'reset';
    expect(circuitRunIssue(design, -1)).toContain('SET/RESET ports');
    expect(forkRecord(payload(design))).toBeUndefined();
  });
});

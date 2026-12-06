import { describe, expect, it } from 'vitest';
import { type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { SIGNAL_FAN_OUT, partPorts } from './machine-ports.ts';
import { circuitRunIssue } from './machine-circuit-validation.ts';

describe('Electrical fan-out', () => {
  it('enforces the same output capacity in editing and imported-run validation', () => {
    const design: Blueprint = {
      parts: [
        part('source', 'manualSwitch', 100, 100),
        ...Array.from({ length: SIGNAL_FAN_OUT + 1 }, (_, i) => part('motor-' + i, 'switchedWheel', 300, i * 100)),
      ],
      links: [],
    };
    expect(partPorts('manualSwitch')).toContainEqual({
      id: 'signal-out',
      channel: 'wire',
      direction: 'output',
      capacity: SIGNAL_FAN_OUT,
    });
    const connect = (i: number) =>
      applyEdit(design, -1, { t: 'link', from: 'source', to: 'motor-' + i }, () => 'wire-' + i);
    for (let i = 0; i < SIGNAL_FAN_OUT; i++) expect(connect(i)).toBe(true);
    expect(connect(SIGNAL_FAN_OUT)).toBe(false);
    expect(circuitRunIssue(design, -1)).toBeUndefined();
    design.links.push({ id: 'excess', from: 'source', to: 'motor-' + SIGNAL_FAN_OUT, type: 'wire', length: 0 });
    expect(circuitRunIssue(design, -1)).toContain('output exceeds');
    design.links.pop();
    expect(applyEdit(design, -1, { t: 'unlink', id: 'wire-0' })).toBe(true);
    expect(connect(SIGNAL_FAN_OUT)).toBe(true);
    expect(circuitRunIssue(design, -1)).toBeUndefined();
  });
});

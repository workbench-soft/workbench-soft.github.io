import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { drivenThrough } from './machine-transmission-evidence.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { partPorts } from './machine-ports.ts';

function fixture(): Blueprint {
  const design: Blueprint = {
    parts: [
      part('drive', 'pulleyTorqueHeavy', 280, 300),
      part('clutch', 'beltClutch', 480, 300),
      part('load', 'pulleyDrive', 680, 300),
      part('clock', 'clock', 480, 100),
    ],
    links: [],
  };
  for (const [from, to] of [
    ['drive', 'clutch'],
    ['clutch', 'load'],
    ['clock', 'clutch'],
  ]) {
    expect(applyEdit(design, -1, { t: 'link', from, to }, () => from + to)).toBe(true);
  }
  expect(mechanicalRunIssue(design, -1)).toBeUndefined();
  return design;
}

function advance(live: ReturnType<typeof bodies>, design: Blueprint, ticks: number) {
  for (let i = 0; i < ticks; i++) step(live, design.links);
}

describe('W03 physically disengaging belt clutch', () => {
  it('engages, releases, and re-engages without a false causal path', () => {
    const design = fixture();
    const live = bodies(design);
    advance(live, design, 30);
    expect(hasSignal(live, 'clutch')).toBe(true);
    expect(live[2].spin).toBeCloseTo(3, 1);
    expect(drivenThrough(live, 'load', 'pulleyTorqueHeavy')).toBe(true);
    advance(live, design, 30);
    expect(hasSignal(live, 'clutch')).toBe(false);
    expect(live[2].spin).toBeCloseTo(-3, 1);
    expect(drivenThrough(live, 'load', 'pulleyTorqueHeavy')).toBe(false);
    advance(live, design, 30);
    expect(live[2].spin).toBeCloseTo(3, 1);
    expect(drivenThrough(live, 'load', 'pulleyTorqueHeavy')).toBe(true);
    const reset = bodies(design);
    advance(reset, design, 90);
    expect(reset).toEqual(live);
  });

  it('defaults to disengaged without a wire and exposes mechanical and signal ports', () => {
    const design = fixture();
    design.links = design.links.filter((l) => l.type !== 'wire');
    const live = bodies(design);
    advance(live, design, 180);
    expect(live[2].spin).toBeCloseTo(-3, 1);
    expect(drivenThrough(live, 'load', 'pulleyTorqueHeavy')).toBe(false);
    const ports = partPorts('beltClutch').filter((p) => p.channel === 'wire' || p.channel === 'belt');
    expect(ports.map((p) => p.id)).toEqual(['signal-in', 'axle']);
  });
});

import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Kind, type Part } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { activeSignals } from './machine-signals.ts';
import { part } from './machine-puzzle-builder.ts';

function run(kind: Kind, payloads: Part[]) {
  const design: Blueprint = {
    parts: [part('switch', kind, 250, 250), part('wheel', 'switchedWheel', 550, 250), ...payloads],
    links: [],
  };
  expect(applyEdit(design, -1, { t: 'link', from: 'switch', to: 'wheel' }, () => 'wire')).toBe(true);
  const live = bodies(design);
  for (let i = 0; i < 180; i++) step(live, design.links);
  return { live, design };
}

describe('Physical contact switches', () => {
  it('does not activate the pressure plate under a light payload', () => {
    const { live } = run('pressureSwitch', [part('foam', 'block', 250, 140)]);
    expect(activeSignals(live)).not.toContain('switch');
    expect(live[1].spin).toBe(0);
    expect(live[2].y).toBeLessThan(250);
  });

  it('activates a pressure plate under a heavy payload and resets with a new world', () => {
    const { live, design } = run('pressureSwitch', [part('iron', 'weight', 250, 140)]);
    expect(activeSignals(live)).toContain('switch');
    expect(live[1].spin).toBeCloseTo(-2.4);
    expect(live[2].y).toBeLessThan(250);
    const reset = bodies(design);
    step(reset, design.links);
    expect(activeSignals(reset)).toEqual([]);
  });

  it('combines simultaneous loads that would not independently meet the threshold', () => {
    const { live } = run('pressureSwitch', [
      part('a', 'crate', 220, 140),
      part('b', 'crate', 280, 140),
    ]);
    expect(activeSignals(live)).toContain('switch');
    expect(live[1].spin).toBeCloseTo(-2.4);
  });

  it('activates a solid limit switch even under a light payload', () => {
    const { live } = run('limitSwitch', [part('foam', 'block', 250, 140)]);
    expect(activeSignals(live)).toContain('switch');
    expect(live[1].spin).toBeCloseTo(-2.4);
    expect(live[2].y).toBeLessThan(250);
  });
});

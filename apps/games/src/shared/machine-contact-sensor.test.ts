import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Kind } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { activeSignals } from './machine-signals.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';

function design(kind: Kind = 'contactSensor'): Blueprint {
  const blueprint: Blueprint = {
    parts: [
      part('sensor', kind, 180, 180),
      part('a', 'ball', 150, 100),
      part('b', 'ball', 210, 70),
      part('wheel', 'switchedWheel', 550, 200),
    ],
    links: [],
  };
  expect(applyEdit(blueprint, -1, { t: 'link', from: 'sensor', to: 'wheel' }, () => 'wire')).toBe(true);
  return blueprint;
}

describe('Momentary contact sensor', () => {
  it('stays high across overlapping contacts and turns the motor off after the last leaves', () => {
    const blueprint = design();
    const live = bodies(blueprint);
    let started = false;
    let ended = false;
    let transitions = 0;
    let previous = false;
    for (let i = 0; i < 120; i++) {
      step(live, blueprint.links);
      const on = activeSignals(live).includes('sensor');
      if (on !== previous) transitions++;
      previous = on;
      if (on) started = true;
      if (started && !on) ended = true;
    }
    expect(started).toBe(true);
    expect(ended).toBe(true);
    expect(transitions).toBe(2);
    expect(activeSignals(live)).toEqual([]);
    expect(live[3].spin).toBe(0);
    const reset = bodies(blueprint);
    step(reset, blueprint.links);
    expect(activeSignals(reset)).toEqual([]);
  });

  it('preserves the published optical sensor latch behavior', () => {
    const blueprint = design('sensor');
    const live = bodies(blueprint);
    for (let i = 0; i < 120; i++) step(live, blueprint.links);
    expect(activeSignals(live)).toContain('sensor');
    expect(activeSignals(live)).toContain('wheel');
    expect(live[3].spin).toBeCloseTo(-2.4);
  });
});

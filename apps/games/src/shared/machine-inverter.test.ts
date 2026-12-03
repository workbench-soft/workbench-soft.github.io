import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Part } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { activeSignals } from './machine-signals.ts';
import { part } from './machine-puzzle-builder.ts';

function circuit(trigger: Part | undefined, delay = false) {
  const design: Blueprint = {
    parts: [
      part('sensor', 'sensor', 180, 240),
      part('not', 'notGate', 360, 240),
      part('wheel', 'switchedWheel', 560, 300),
    ],
    links: [],
  };
  if (trigger) design.parts.push(trigger);
  if (delay) design.parts.push(part('timer', 'timer', 460, 200));
  const wires = delay
    ? [
        ['sensor', 'not'],
        ['not', 'timer'],
        ['timer', 'wheel'],
      ]
    : [
        ['sensor', 'not'],
        ['not', 'wheel'],
      ];
  for (const [from, to] of wires) if (!applyEdit(design, -1, { t: 'link', from, to })) throw Error('Invalid wire');
  return design;
}

describe('Inverting circuits', () => {
  it('turns a motor on for a low input and off after the sensor fires', () => {
    const design = circuit(part('trigger', 'ball', 180, 90));
    const live = bodies(design);
    step(live, design.links);
    expect(activeSignals(live)).toContain('wheel');
    expect(live[2].spin).toBeCloseTo(-2.4);
    for (let i = 0; i < 90; i++) step(live, design.links);
    expect(activeSignals(live)).toEqual(['sensor']);
    expect(live[2].spin).toBe(0);
  });
  it('cancels a pending timer when its input goes low before the delay', () => {
    const design = circuit(part('trigger', 'ball', 180, 200), true);
    const live = bodies(design);
    let started = false;
    for (let i = 0; i < 90; i++) {
      step(live, design.links);
      started ||= activeSignals(live).includes('wheel');
    }
    expect(started).toBe(false);
  });
  it('does not power an unwired inverter or accept a second input', () => {
    const design = circuit(undefined);
    design.parts.push(part('other', 'sensor', 180, 100));
    expect(applyEdit(design, -1, { t: 'link', from: 'other', to: 'not' })).toBe(false);
    design.links = design.links.filter((link) => link.from !== 'sensor');
    const live = bodies(design);
    step(live, design.links);
    expect(activeSignals(live)).toEqual([]);
  });
});

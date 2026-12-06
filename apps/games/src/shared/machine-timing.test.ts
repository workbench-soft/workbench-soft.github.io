import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Kind } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { activeSignals } from './machine-signals.ts';
import { part } from './machine-puzzle-builder.ts';

function circuit(kind: Kind, sensor: Kind = 'sensor'): Blueprint {
  const design: Blueprint = {
    parts: [
      part('ball', 'ball', 170, 80),
      part('sensor', sensor, 170, 130),
      part('timer', kind, 270, 90),
      part('wheel', 'switchedWheel', 550, 200),
      part('extra', 'sensor', 700, 130),
    ],
    links: [],
  };
  const connect = (from: string, to: string) => applyEdit(design, -1, { t: 'link', from, to }, () => from + '-' + to);
  expect(connect('sensor', 'timer')).toBe(true);
  expect(connect('timer', 'wheel')).toBe(true);
  return design;
}

describe('Fixed-step timing elements', () => {
  it.each([
    ['relay', 0],
    ['timerFast', 6],
    ['timerSecond', 60],
    ['timerLong', 120],
  ] as const)('%s delays by %s ticks, with one contact-processing tick', (kind, delay) => {
    const design = circuit(kind);
    expect(applyEdit(design, -1, { t: 'link', from: 'extra', to: 'timer' }, () => 'extra-wire')).toBe(false);
    const live = bodies(design);
    let input = -1;
    let output = -1;
    for (let i = 0; i < 240; i++) {
      step(live, design.links);
      const signals = activeSignals(live);
      if (input < 0 && signals.includes('sensor')) input = i;
      if (output < 0 && signals.includes('wheel')) output = i;
    }
    expect(input).toBeGreaterThanOrEqual(0);
    expect(output - input).toBe(delay + 1);
    expect(live[3].spin).toBeCloseTo(-2.4);
    const reset = bodies(design);
    step(reset, design.links);
    expect(activeSignals(reset)).toEqual([]);
  });

  it('cancels a pending delay when a momentary input goes low', () => {
    const design = circuit('timerLong', 'contactSensor');
    const live = bodies(design);
    let inputSeen = false;
    let outputSeen = false;
    for (let i = 0; i < 240; i++) {
      step(live, design.links);
      const signals = activeSignals(live);
      inputSeen ||= signals.includes('sensor');
      outputSeen ||= signals.includes('timer') || signals.includes('wheel');
    }
    expect(inputSeen).toBe(true);
    expect(outputSeen).toBe(false);
    expect(activeSignals(live)).toEqual([]);
    expect(live[3].spin).toBe(0);
  });

  it('deactivates an immediate relay when contact ends', () => {
    const design = circuit('relay', 'contactSensor');
    const live = bodies(design);
    let outputSeen = false;
    for (let i = 0; i < 120; i++) {
      step(live, design.links);
      outputSeen ||= activeSignals(live).includes('wheel');
    }
    expect(outputSeen).toBe(true);
    expect(activeSignals(live)).toEqual([]);
    expect(live[3].spin).toBe(0);
  });
});

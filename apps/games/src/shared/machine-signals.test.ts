import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Part } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { activeSignals } from './machine-signals.ts';

const parts: Part[] = [
  { id: 'trigger', kind: 'ball', x: 170, y: 80, a: 0 },
  { id: 'sensor', kind: 'sensor', x: 170, y: 130, a: 0 },
  { id: 'relay', kind: 'timer', x: 270, y: 90, a: 0 },
  { id: 'wheel', kind: 'switchedWheel', x: 550, y: 200, a: 0 },
];
function connect(design: Blueprint, from: string, to: string) {
  return applyEdit(design, -1, { t: 'link', from, to }, () => from + '-' + to);
}

describe('Signal circuits', () => {
  it('activates only wired devices, delays by 21 ticks and resets on a new simulation', () => {
    const design = { parts, links: [] } satisfies Blueprint;
    expect(connect(design, 'sensor', 'relay')).toBe(true);
    expect(connect(design, 'relay', 'wheel')).toBe(true);
    const live = bodies(design);
    let start = -1;
    let finish = -1;
    for (let i = 0; i < 120; i++) {
      step(live, design.links);
      const signals = activeSignals(live);
      if (signals.includes('sensor') && start < 0) start = i;
      if (signals.includes('wheel') && finish < 0) finish = i;
    }
    expect(start).toBeGreaterThanOrEqual(0);
    expect(finish - start).toBe(22);
    expect(live[3].spin).toBeCloseTo(-2.4);
    const unwired = bodies({ parts, links: [] });
    for (let i = 0; i < 120; i++) step(unwired, []);
    expect(activeSignals(unwired)).toEqual(['sensor']);
    expect(unwired[3].spin).toBe(0);
  });
  it('rejects invalid, duplicate and cyclic wires and supports disconnection', () => {
    const design: Blueprint = {
      parts: [
        ...parts,
        { id: 'relay2', kind: 'timer', x: 300, y: 100, a: 0 },
        { id: 'relay3', kind: 'timer', x: 340, y: 100, a: 0 },
      ],
      links: [],
    };
    expect(connect(design, 'relay', 'relay2')).toBe(true);
    expect(connect(design, 'relay2', 'relay3')).toBe(true);
    expect(connect(design, 'relay3', 'relay')).toBe(false);
    expect(connect(design, 'relay', 'relay2')).toBe(false);
    expect(connect(design, 'trigger', 'sensor')).toBe(false);
    expect(applyEdit(design, -1, { t: 'disconnect', id: 'relay2' })).toBe(true);
    expect(design.links).toEqual([]);
  });
});

import { describe, expect, it } from 'vitest';
import { bodies } from './machine.ts';
import { framePoses } from '../../worker/machine-frame.ts';
import { part } from './machine-puzzle-builder.ts';
import { step } from './machine-physics.ts';
import { drainImpact } from './machine-impacts.ts';

describe('Live physics frames', () => {
  it('streams rotors, actuators and dynamic objects, but not stationary structures', () => {
    const live = bodies({
      parts: [
        part('gear', 'gearSmall', 100, 100),
        part('pulley', 'pulleyDrive', 300, 100),
        part('motor', 'switchedWheel', 450, 100),
        part('ball', 'ball', 500, 100),
        part('beam', 'beam', 500, 300),
      ],
      links: [],
    });
    for (let i = 0; i < 20; i++) step(live, []);
    const frame = framePoses(live);
    expect(frame.map((pose) => pose[0])).toEqual(['gear', 'pulley', 'motor', 'ball']);
    expect(frame[1][3]).not.toBe(0);
  });
  it('coalesces real collision impulses into a bounded, consumable frame event', () => {
    const live = bodies({ parts: [part('ball', 'steel', 480, 100), part('beam', 'beam', 480, 300)], links: [] });
    for (let i = 0; i < 90; i++) step(live, []);
    const impact = drainImpact(live);
    expect(impact).toBeGreaterThan(0);
    expect(impact).toBeLessThanOrEqual(1);
    expect(drainImpact(live)).toBe(0);
  });
});

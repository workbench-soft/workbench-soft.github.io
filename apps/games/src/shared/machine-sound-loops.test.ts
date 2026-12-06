import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { step } from './machine-physics.ts';
import { applySwitchEvent } from './machine-run-switch-events.ts';
import { machineSoundLoops } from './machine-sound-loops.ts';

describe('Powered machine audio loops', () => {
  it.each([
    ['wheel', 'motor'],
    ['hamster', 'hamster'],
    ['fan', 'fan'],
    ['conveyor', 'belt'],
    ['gearSmall', 'wheel'],
  ] as const)('maps working %s to %s with a bounded speed', (kind, expected) => {
    const live = bodies({ parts: [part('device', kind, 300, 100)], links: [] });
    live[0].spin = 3;
    step(live, []);
    const loops = machineSoundLoops(live);
    expect(loops).toHaveLength(1);
    expect(loops[0]).toMatchObject({ id: 'device', kind: expected });
    expect(loops[0].speed).toBeGreaterThan(0);
    expect(loops[0].speed).toBeLessThanOrEqual(1);
  });

  it('omits stopped and invalid moving devices, including a stalled powered axle', () => {
    const live = bodies({
      parts: [part('drive', 'gearDrive', 300, 100), part('wheel', 'gearSmall', 500, 100)],
      links: [],
    });
    expect(machineSoundLoops(live)).toEqual([]);
    live[1].spin = Number.NaN;
    expect(machineSoundLoops(live)).toEqual([]);
    live[1].spin = 100;
    expect(machineSoundLoops(live)).toEqual([{ id: 'wheel', kind: 'wheel', speed: 1 }]);
  });

  it.each(['switchedFan', 'switchedBelt', 'switchedHamster', 'switchedGear'] as const)(
    'starts %s only on power and stops at power loss, even if the axle coasts',
    (kind) => {
      const design: Blueprint = {
        parts: [part('switch', 'manualSwitch', 100, 100), part('device', kind, 500, 100)],
        links: [{ id: 'wire', from: 'switch', to: 'device', length: 400, type: 'wire' }],
      };
      const live = bodies(design);
      step(live, design.links);
      expect(machineSoundLoops(live)).toEqual([]);
      expect(applySwitchEvent(live, { tick: 1, partId: 'switch', on: true })).toBe(true);
      for (let tick = 0; tick < 10; tick++) step(live, design.links);
      expect(machineSoundLoops(live)).toHaveLength(1);
      expect(applySwitchEvent(live, { tick: 11, partId: 'switch', on: false })).toBe(true);
      step(live, design.links);
      const minimumSpin = kind === 'switchedGear' ? 0.1 : 0;
      expect(Math.abs(live[1].spin)).toBeGreaterThanOrEqual(minimumSpin);
      expect(machineSoundLoops(live)).toEqual([]);
    },
  );

  it('selects four devices deterministically by kind importance, speed, then ID', () => {
    const live = bodies({
      parts: [
        part('wheel', 'gearSmall', 100, 100),
        part('fan', 'fan', 200, 100),
        part('belt', 'conveyor', 300, 100),
        part('b', 'wheel', 400, 100),
        part('a', 'wheel', 500, 100),
        part('hamster', 'hamster', 600, 100),
      ],
      links: [],
    });
    for (const model of live) model.spin = 3;
    expect(machineSoundLoops(live).map(({ id }) => id)).toEqual(['hamster', 'a', 'b', 'fan']);
    expect(machineSoundLoops(live.toReversed())).toEqual(machineSoundLoops(live));
  });
});

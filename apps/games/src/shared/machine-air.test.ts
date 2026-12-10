import { describe, expect, it } from 'vitest';
import { bodies, type Link, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { hasState } from './machine-part-state.ts';
import { physicalSpecError } from './machine-physical-parameters.ts';
import { bindWorldConditions } from './machine-world-conditions.ts';
import { AIR_PARTS } from './machine-air-catalog.ts';
import { KETTLE_STEAM, airProfileError, heatsFrom } from './machine-air-profile.ts';

const wire = (from: string, to: string): Link => ({ id: from + '-' + to, from, to, length: 100, type: 'wire' });
const at = (id: string, kind: Part['kind'], x: number, y = 380, a = 0): Part => ({ id, kind, x, y, a });

function run(parts: Part[], ticks: number, links: Link[] = [], airDensity?: number) {
  const items = bodies({ parts, links });
  bindWorldConditions(items, airDensity === undefined ? undefined : { airDensity });
  for (let tick = 0; tick < ticks; tick++) step(items, links);
  return items;
}
const y = (items: Part[], id: string) => items.find((part) => part.id === id)!.y;

describe('G09 air', () => {
  it('keeps every air part inside its physical and air bounds', () => {
    for (const spec of Object.values(AIR_PARTS)) {
      expect(physicalSpecError(spec)).toBeUndefined();
      expect(airProfileError(spec.air)).toBeUndefined();
    }
    expect([airProfileError(KETTLE_STEAM), airProfileError({ ...KETTLE_STEAM, cone: 1 })]).toEqual([
      undefined,
      'air cone',
    ]);
    expect([heatsFrom(0, 0, 20, 5, 50, 80), heatsFrom(0, 0, 20, 5, -50, 80), heatsFrom(0, 0, 20, 40, 50, 80)]).toEqual([
      true,
      false,
      false,
    ]);
  });

  it('blows out a candle with the puff of a pressed bellows, and only then', () => {
    const candle = at('candle', 'candle', 430);
    const pressed = run([at('ball', 'steel', 200, 100), at('bellows', 'bellows', 200), candle], 300);
    expect([hasState(pressed, 'candle', 'out'), hasState(pressed, 'candle', 'burning')]).toEqual([true, false]);
    const idle = run([at('bellows', 'bellows', 200), candle], 300);
    expect(hasState(idle, 'candle', 'out')).toBe(false);
  });

  it('blows out a candle in the flow of a powered fan', () => {
    const parts = [
      { ...at('switch', 'manualSwitch', 60, 300), switchOn: true },
      at('fan', 'switchedNarrowFan', 200),
      at('candle', 'candle', 330),
    ];
    expect(hasState(run(parts, 60, [wire('switch', 'fan')]), 'candle', 'out')).toBe(true);
  });

  it('lifts a hot-air balloon only over a flame, and harder in denser air', () => {
    const shelf = at('shelf', 'shortBeam', 400, 300);
    const balloon = at('balloon', 'hotAirBalloon', 400, 264);
    const warm = run([shelf, balloon, at('candle', 'candle', 400, 400)], 200);
    const cold = run([shelf, balloon], 200);
    const dense = run([shelf, balloon, at('candle', 'candle', 400, 400)], 140, [], 1.5);
    const thin = run([shelf, balloon, at('candle', 'candle', 400, 400)], 140, [], 1);
    expect(y(warm, 'balloon')).toBeLessThan(200);
    expect(y(cold, 'balloon')).toBeGreaterThan(250);
    expect(y(dense, 'balloon')).toBeLessThan(y(thin, 'balloon'));
  });

  it('steams from the kettle once it whistles over a flame, and pushes a ball away', () => {
    const parts = [
      at('candle', 'candle', 150, 400),
      at('kettle', 'kettle', 150, 350),
      at('shelf', 'shortBeam', 300, 380),
      at('ball', 'steel', 290, 355),
    ];
    const early = run(parts, 100);
    const late = run(parts, 200);
    expect([hasState(early, 'kettle', 'on'), hasState(late, 'kettle', 'on')]).toEqual([false, true]);
    expect(late.find((part) => part.id === 'ball')!.x).toBeGreaterThan(340);
    expect(run(parts.slice(1), 200).find((part) => part.id === 'ball')!.x).toBeLessThan(300);
  });
});

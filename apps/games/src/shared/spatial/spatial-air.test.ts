import { beforeAll, describe, expect, it } from 'vitest';
import { hasState } from '../machine-part-state.ts';
import { bindWorldConditions } from '../machine-world-conditions.ts';
import { bodies, type Body, type Link, type Part } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { at, intoDepth, wire } from './spatial-parity.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

/** Runs a flat scene turned a quarter into depth. */
function deep(parts: Part[], ticks: number, links: Link[] = [], airDensity?: number) {
  const design = intoDepth({ parts, links });
  expect(spatialDesignIssue(design)).toBeUndefined();
  const live = bodies(design);
  bindWorldConditions(live, airDensity === undefined ? undefined : { airDensity });
  for (let tick = 0; tick < ticks; tick++) stepSpatial(live, links);
  return live;
}
const find = (live: Body[], id: string) => live.find((part) => part.id === id) as Body & { z: number };

/** Height of a balloon after 200 ticks with a candle `z` px in front of it. */
function heightOver(z: number) {
  const parts = [
    at('shelf', 'shortBeam', 400, 300, 0, { z: 0 }),
    at('balloon', 'hotAirBalloon', 400, 264, 0, { z: 0 }),
    at('candle', 'candle', 400, 400, 0, { z }),
  ];
  const live = bodies({ space: 'spatial', parts, links: [] });
  for (let tick = 0; tick < 200; tick++) stepSpatial(live);
  return find(live, 'balloon').y;
}

describe('G09 air in depth', () => {
  it('blows out a candle with a pressed bellows and pushes a ball, and only then', () => {
    const bellows = at('bellows', 'bellows', 200, 380);
    const candle = at('candle', 'candle', 430, 380);
    const pressed = deep([at('weight', 'steel', 200, 100), bellows, candle], 300);
    expect([hasState(pressed, 'candle', 'out'), hasState(pressed, 'candle', 'burning')]).toEqual([true, false]);
    expect(hasState(deep([bellows, candle], 300), 'candle', 'out')).toBe(false);
    const shelf = [at('shelf', 'shortBeam', 300, 410), at('cork', 'cork', 300, 388)];
    expect(find(deep([at('weight', 'steel', 200, 100), bellows, ...shelf], 90), 'cork').z).toBeGreaterThan(330);
  });

  it('blows out a candle in the flow of a powered fan', () => {
    const parts = [
      at('switch', 'manualSwitch', 60, 300, 0, { switchOn: true }),
      at('fan', 'switchedNarrowFan', 200, 380),
      at('candle', 'candle', 330, 380),
    ];
    expect(hasState(deep(parts, 60, [wire('switch', 'fan')]), 'candle', 'out')).toBe(true);
  });

  it('lifts a hot-air balloon only over a flame, and harder in denser air', () => {
    const shelf = [at('shelf', 'shortBeam', 400, 300), at('balloon', 'hotAirBalloon', 400, 264)];
    const flame = at('candle', 'candle', 400, 400);
    expect(find(deep([...shelf, flame], 200), 'balloon').y).toBeLessThan(200);
    expect(find(deep(shelf, 200), 'balloon').y).toBeGreaterThan(250);
    const [dense, thin] = [1.5, 1].map((density) => find(deep([...shelf, flame], 140, [], density), 'balloon').y);
    expect(dense).toBeLessThan(thin!);
  });

  it('warms the balloon only straight above the flame, not at another depth', () => {
    expect(heightOver(0)).toBeLessThan(200);
    expect(heightOver(120)).toBeGreaterThan(250);
  });
});

import { describe, expect, it } from 'vitest';
import { bodies, type Kind } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { step } from './machine-physics.ts';
import { drainImpact } from './machine-impacts.ts';
import { drainSoundImpacts, recordSoundImpact } from './machine-sound-impacts.ts';

function fall(kind: Kind) {
  return bodies({ parts: [part('payload', kind, 480, 100), part('floor', 'beam', 480, 300)], links: [] });
}

describe('Material contact audio telemetry', () => {
  it.each([
    ['steel', 'metal'],
    ['crate', 'wood'],
    ['rubber', 'rubber'],
    ['marble', 'glass'],
  ] as const)('reports a real %s impact on a metal platform as %s', (kind, material) => {
    const live = fall(kind);
    for (let tick = 0; tick < 90; tick++) step(live, []);
    const events = drainSoundImpacts(live);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ id: 'payload', material });
    expect(events[0].level).toBeGreaterThan(0);
    expect(events[0].level).toBeLessThanOrEqual(1);
    expect(drainImpact(live)).toBe(events[0].level);
    expect(drainSoundImpacts(live)).toEqual([]);
    expect(drainImpact(live)).toBe(0);
  });

  it('does not retrigger a resting contact or carry pending collisions into a reset', () => {
    const live = fall('steel');
    for (let tick = 0; tick < 180; tick++) step(live, []);
    expect(drainSoundImpacts(live)).toHaveLength(1);
    for (let tick = 0; tick < 180; tick++) step(live, []);
    expect(drainSoundImpacts(live)).toEqual([]);
    const beforeReset = fall('steel');
    for (let tick = 0; tick < 90; tick++) step(beforeReset, []);
    const reset = fall('steel');
    step(reset, []);
    expect(drainSoundImpacts(reset)).toEqual([]);
    expect(drainSoundImpacts(beforeReset)).toHaveLength(1);
  });

  it('keeps only three strongest distinct sources, with stable ordering for ties', () => {
    const live = fall('steel');
    for (const [id, level] of [
      ['d', 0.2],
      ['a', 0.5],
      ['c', 0.8],
      ['b', 0.5],
      ['a', 0.9],
    ] as const) {
      recordSoundImpact(live, { id, material: 'metal', level });
    }
    recordSoundImpact(live, { id: 'a', material: 'metal', level: 0.1 });
    expect(drainSoundImpacts(live).map(({ id, level }) => [id, level])).toEqual([
      ['a', 0.9],
      ['c', 0.8],
      ['b', 0.5],
    ]);
  });

  it('allows a later real bounce after the original contact has ended', () => {
    const live = fall('rubber');
    const impactTicks: number[] = [];
    for (let tick = 0; tick < 180; tick++) {
      step(live, []);
      if (drainSoundImpacts(live).length) impactTicks.push(tick);
    }
    expect(impactTicks.length).toBeGreaterThan(1);
    expect(impactTicks.length).toBeLessThan(10);
    expect(impactTicks[1] - impactTicks[0]).toBeGreaterThan(10);
  });

  it('keeps legacy scalar consumers independent from material consumers', () => {
    const live = fall('steel');
    for (let tick = 0; tick < 90; tick++) step(live, []);
    expect(drainImpact(live)).toBeGreaterThan(0);
    expect(drainSoundImpacts(live)).toHaveLength(1);
  });
});

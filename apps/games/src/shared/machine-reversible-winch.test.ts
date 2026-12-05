import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { applySwitchEvent } from './machine-run-switch-events.ts';
import { replayRun } from './machine-replay.ts';
import { reversibleFixture } from './machine-reversible-winch-fixture.ts';

function run(design: Blueprint, ticks: number) {
  const live = bodies(design);
  for (let tick = 0; tick < ticks; tick++) step(live, design.links);
  return live;
}

describe('W03 reversible cable winch physics', () => {
  it('pays out beyond the original rope, reverses, and deterministically repeats the entire run', () => {
    const design = reversibleFixture();
    const live = bodies(design);
    const heights = new Map<number, number>();
    const events = [
      { tick: 120, partId: 'switch', on: true },
      { tick: 360, partId: 'switch', on: false },
    ];
    for (let tick = 1; tick <= 960; tick++) {
      step(live, design.links);
      const load = live[1];
      expect(Math.hypot(load.x - 480, load.y - 100)).toBeLessThanOrEqual(341);
      expect([load.x, load.y, load.a, load.vx, load.vy, load.spin].every(Number.isFinite)).toBe(true);
      if (tick === 120 || tick === 360) heights.set(tick, load.y);
      for (const event of events) {
        if (event.tick === tick && !applySwitchEvent(live, event)) throw Error('Invalid direction event');
      }
    }
    expect(heights.get(120)).toBeGreaterThan(375);
    expect(heights.get(360)).toBeLessThan(180);
    expect(live[1].y).toBeCloseTo(440, 0);
    expect(replayRun(design, -1, 960, events)).toEqual(live);
    expect(replayRun(design, -1, 960, events)).toEqual(live);
    expect(design.parts[2].switchOn).toBe(false);
    expect(design.links[0].length).toBe(160);
  });

  it('holds an unwired spool and caps payout at 480 pixels even for a long initial cable', () => {
    const disconnected = reversibleFixture();
    disconnected.links = disconnected.links.filter((link) => link.type !== 'wire');
    expect(run(disconnected, 600)[1].y).toBeCloseTo(265.3, 0);
    for (const length of [400, 480]) {
      const design = reversibleFixture(length);
      const live = run(design, 600);
      expect(live[1].y).toBeCloseTo(580, 0);
      expect(run(design, 600)).toEqual(live);
    }
  });

  it('stalls under overload without accumulating stretch and lifts with a sufficient force rating', () => {
    const weak = reversibleFixture();
    weak.parts[0].winchForce = 45;
    weak.parts[1].kind = 'weight';
    weak.parts[2].switchOn = true;
    const strong = structuredClone(weak);
    strong.parts[0].winchForce = 160;
    const stalled = run(weak, 900);
    expect(stalled[1].y).toBeCloseTo(440, 0);
    expect(stalled[1].vy).toBeCloseTo(0, 4);
    expect(run(strong, 900)[1].y).toBeLessThan(210);
    expect(run(weak, 900)).toEqual(stalled);
  });
});

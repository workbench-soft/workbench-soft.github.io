import { beforeAll, describe, expect, it } from 'vitest';
import { applyEdit } from '../machine-commands.ts';
import { beginEventTick, physicsCombinedEpisodeTrace } from '../machine-physics-events.ts';
import { mechanicalRunIssue } from '../machine-run-validation.ts';
import { drivenThroughIds } from '../machine-transmission-evidence.ts';
import { bodies, STEP, type Blueprint, type Body } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { clutchFixture } from './spatial-clutch-fixture.ts';
import { restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { spatialSimulation, stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

function advance(live: Body[], design: Blueprint, ticks: number, load = 0) {
  const simulation = spatialSimulation(live, design.links);
  const receiver = simulation.entries.find(({ model }) => model.id === 'receiver')!.body;
  for (let i = 0; i < ticks; i++) {
    if (load) receiver.applyTorqueImpulse({ x: load * STEP, y: 0, z: 0 }, true);
    beginEventTick(live);
    stepSpatial(live, design.links);
  }
  return Object.fromEntries(simulation.entries.map(({ model, body }) => [model.id, body.angvel().x]));
}

function signal(live: Body[], on: boolean) {
  live.find(({ id }) => id === 'switch')!.switchOn = on;
}

describe('spatial transmission clutches', () => {
  it.each(['beltClutch', 'lightFrictionClutch', 'heavyFrictionClutch'] as const)(
    'builds %s at depth, engages and releases its drive path',
    (kind) => {
      const design = clutchFixture(kind);
      const links = design.links.splice(0);
      for (const { id, from, to } of links) expect(applyEdit(design, -1, { t: 'link', from, to }, () => id)).toBe(true);
      expect(mechanicalRunIssue(design, -1)).toBeUndefined();
      expect(spatialDesignIssue(design)).toBeUndefined();
      const live = bodies(design);
      const open = advance(live, design, 60);
      expect(open.driver).toBeLessThan(-2.5);
      expect(open.receiver).toBeCloseTo(0, 5);
      expect(drivenThroughIds(live, 'output', ['driver', 'clutch', 'receiver'])).toBe(false);
      signal(live, true);
      const engaged = advance(live, design, 180, 0.5);
      expect(engaged.receiver).toBeLessThan(-1);
      expect(engaged.receiver / engaged.driver).toBeCloseTo(2 / 3, 4);
      expect(engaged.output / engaged.receiver).toBeCloseTo(2, 4);
      expect(drivenThroughIds(live, 'output', ['driver', 'clutch', 'receiver'])).toBe(true);
      expect(physicsCombinedEpisodeTrace(live, true).events).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ type: 'transmission-power', sourceId: 'clutch', targetId: 'receiver' }),
        ]),
      );
      signal(live, false);
      const released = advance(live, design, 15, 8);
      expect(released.receiver).toBeGreaterThan(engaged.receiver + 0.1);
      expect(released.output / released.receiver).toBeCloseTo(2, 4);
      expect(drivenThroughIds(live, 'output', ['driver', 'clutch', 'receiver'])).toBe(false);
    },
  );

  it('slips over the configured torque and resumes the load and switch sequence after copying a snapshot', () => {
    const design = clutchFixture('heavyFrictionClutch');
    design.parts.find(({ id }) => id === 'clutch')!.clutchTorque = 0.5;
    const live = bodies(design);
    signal(live, true);
    const overloaded = advance(live, design, 60, 3);
    expect(overloaded.driver).toBeLessThan(-2.5);
    expect(overloaded.receiver).toBeGreaterThan(0.1);
    expect(overloaded.output / overloaded.receiver).toBeCloseTo(2, 4);
    const reversed = { ...design, parts: design.parts.toReversed(), links: design.links.toReversed() };
    const restored = bodies(reversed);
    restoreSpatialSnapshot(restored, takeSpatialSnapshot(live).slice(), reversed.links);
    for (const [on, load] of [
      [true, 3],
      [false, 0],
      [true, 0],
    ] as const) {
      signal(live, on);
      signal(restored, on);
      expect(advance(restored, reversed, 30, load)).toEqual(advance(live, design, 30, load));
    }
    expect(takeSpatialSnapshot(restored)).toEqual(takeSpatialSnapshot(live));
  });
});

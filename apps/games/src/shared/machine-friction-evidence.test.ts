import { describe, expect, it } from 'vitest';
import { bodies, STEP } from './machine.ts';
import { step } from './machine-physics.ts';
import { replayRun } from './machine-replay.ts';
import { physicsCombinedEpisodeTrace } from './machine-physics-events.ts';
import { transmissionLoadReader } from './machine-transmission-load.ts';
import { transmissionPowerReader } from './machine-transmission-power.ts';
import { frictionSamples } from './machine-friction-evidence.ts';
import { frictionCircuit, frictionPair } from './machine-friction-fixture.ts';

describe('W03 measured friction evidence', () => {
  it.each([false, true])(
    'measures native reaction and directed power independently of link direction %s',
    (reverse) => {
      const pair = frictionPair('pulleyLarge', 'lightFrictionClutch', reverse);
      for (const entry of pair.entries) entry.body.setAngularDamping(0);
      pair.entries[0].body.setAngularVelocity(3);
      const kinetic = () =>
        pair.entries.reduce((sum, { body }) => sum + (body.getInertia() * body.getAngularVelocity() ** 2) / 2, 0);
      const before = kinetic();
      pair.update();
      pair.world.step(STEP);
      const sample = frictionSamples(pair.world)[0];
      expect(kinetic()).toBeLessThan(before);
      expect(sample.powerA + sample.powerB).toBeLessThan(0);
      expect(sample.torqueB).toBeCloseTo(sample.torqueA * (reverse ? -1.5 : -2 / 3), 12);
      const load = transmissionLoadReader(pair.world, pair.entries)();
      const power = transmissionPowerReader(pair.world, pair.entries)();
      expect(load).toHaveLength(1);
      expect(load[0].reactionTorque).toBeGreaterThan(0);
      expect(power).toHaveLength(1);
      expect(power[0]).toMatchObject({ sourceId: 'a', targetId: 'b' });
      expect(power[0].watts).toBeGreaterThan(0);
      pair.active.clear();
      pair.update();
      expect(transmissionLoadReader(pair.world, pair.entries)()).toEqual([]);
      expect(transmissionPowerReader(pair.world, pair.entries)()).toEqual([]);
    },
  );

  it('does not invent transfer from HIGH, zero torque, or two shafts braking each other', () => {
    const pair = frictionPair('pulleyLarge', 'lightFrictionClutch');
    pair.update();
    pair.world.step(STEP);
    expect(transmissionLoadReader(pair.world, pair.entries)()).toEqual([]);
    expect(transmissionPowerReader(pair.world, pair.entries)()).toEqual([]);
    pair.entries[0].body.setAngularVelocity(3);
    pair.entries[1].body.setAngularVelocity(-3);
    pair.update();
    pair.world.step(STEP);
    expect(transmissionLoadReader(pair.world, pair.entries)()).toHaveLength(1);
    expect(transmissionPowerReader(pair.world, pair.entries)()).toEqual([]);
    expect(frictionSamples(pair.world)[0].powerA).toBeLessThan(0);
    expect(frictionSamples(pair.world)[0].powerB).toBeLessThan(0);
  });

  it('records only engaged physical transfer and restores the same evidence on replay', () => {
    const design = frictionCircuit();
    design.parts[2].kind = 'pulleySmall';
    const live = bodies(design);
    for (let tick = 0; tick < 90; tick++) step(live, design.links);
    const trace = physicsCombinedEpisodeTrace(live, true);
    const events = trace.events.filter(
      (event) => event.type === 'transmission-load' || event.type === 'transmission-power',
    );
    expect(events.some((event) => event.type === 'transmission-power')).toBe(true);
    expect(events.every((event) => event.endTick <= 30 || event.tick >= 61)).toBe(true);
    expect(physicsCombinedEpisodeTrace(replayRun(design, -1, 90), true)).toEqual(trace);
    design.links = design.links.filter((link) => link.type !== 'wire');
    const disconnected = replayRun(design, -1, 90);
    expect(
      physicsCombinedEpisodeTrace(disconnected, true).events.some((event) => event.type.startsWith('transmission-')),
    ).toBe(false);
  });
});

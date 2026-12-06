import { describe, expect, it } from 'vitest';
import { World } from 'planck';
import { bodies, type Kind } from './machine.ts';
import { createEntries } from './machine-physics-bodies.ts';

function create(kind: Kind) {
  const world = new World();
  const live = bodies({ parts: [{ id: 'part', kind, x: 400, y: 300, a: 0 }], links: [] });
  const [entry] = createEntries(world, live);
  return { world, entry };
}

describe('W02 mechanism preparation handlers', () => {
  it('prepares passive, powered and switched axles with their existing motor settings', () => {
    const passive = create('gearSmall');
    const powered = create('gearDrive');
    const switched = create('switchedGear');
    for (const result of [passive, powered, switched]) {
      expect(result.world.getJointCount()).toBe(1);
      expect(result.entry.axle).toBeDefined();
      expect(result.entry.body.isDynamic()).toBe(true);
    }
    expect(passive.entry.axle?.isMotorEnabled()).toBe(false);
    expect(powered.entry.axle?.isMotorEnabled()).toBe(true);
    expect(powered.entry.axle?.getMotorSpeed()).toBe(3);
    expect(switched.entry.axle?.isMotorEnabled()).toBe(false);
  });

  it('prepares slides and pivots without exposing a signal-controlled rotor axle', () => {
    for (const kind of ['linearPusher', 'slideCarriage', 'limitedHinge'] as const) {
      const { world, entry } = create(kind);
      expect(world.getJointCount()).toBe(1);
      expect(entry.axle).toBeUndefined();
    }
    const { world, entry } = create('ball');
    expect(world.getJointCount()).toBe(0);
    expect(entry.axle).toBeUndefined();
  });

  it('creates independent physical joints for a new run', () => {
    const first = create('gearDrive');
    const second = create('gearDrive');
    expect(first.entry.axle).not.toBe(second.entry.axle);
    first.entry.axle?.enableMotor(false);
    expect(second.entry.axle?.isMotorEnabled()).toBe(true);
  });
});

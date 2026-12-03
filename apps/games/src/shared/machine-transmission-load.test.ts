import { describe, expect, it } from 'vitest';
import { World } from 'planck';
import { bodies, STEP, type Blueprint } from './machine.ts';
import { createEntries } from './machine-physics-bodies.ts';
import { connectTransmissions } from './machine-transmission-physics.ts';
import { MIN_REACTION_TORQUE, transmissionLoadReader } from './machine-transmission-load.ts';

const design: Blueprint = {
  parts: [
    { id: 'drive', kind: 'gearDrive', x: 100, y: 100, a: 0 },
    { id: 'load', kind: 'gearSmall', x: 156, y: 100, a: 0 },
  ],
  links: [{ id: 'gear', from: 'drive', to: 'load', length: 56, type: 'gear' }],
};

function setup(connected: boolean) {
  const world = new World();
  const live = bodies(design);
  const entries = createEntries(world, live);
  if (connected) connectTransmissions(world, entries, design.links, live);
  return { world, entries, read: transmissionLoadReader(world, entries) };
}

describe('W02 transmission load measurement', () => {
  it('observes real reaction torque between connected powered axles', () => {
    const { world, entries, read } = setup(true);
    for (let i = 0; i < 5; i++) {
      entries[1].body.applyTorque(10, true);
      world.step(STEP);
    }
    const loads = read();
    expect(loads).toHaveLength(1);
    expect(loads[0]).toMatchObject({ partA: 'drive', partB: 'load', portA: 'axle', portB: 'axle' });
    expect(loads[0].reactionTorque).toBeGreaterThanOrEqual(MIN_REACTION_TORQUE);
  });

  it('does not infer load from disconnected or removed gear constraints', () => {
    const absent = setup(false);
    absent.world.step(STEP);
    expect(absent.read()).toEqual([]);
    const present = setup(true);
    present.world.step(STEP);
    for (let joint = present.world.getJointList(); joint; joint = joint.getNext()) {
      if (joint.getType() === 'gear-joint') {
        present.world.destroyJoint(joint);
        break;
      }
    }
    present.world.step(STEP);
    expect(present.read()).toEqual([]);
  });
});

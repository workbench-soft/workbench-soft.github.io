import { describe, expect, it } from 'vitest';
import { World } from 'planck';
import { bodies, STEP, type Blueprint } from './machine.ts';
import { createEntries } from './machine-physics-bodies.ts';
import { connectTransmissions } from './machine-transmission-physics.ts';
import { MIN_TRANSFER_POWER, transmissionPowerReader } from './machine-transmission-power.ts';

function setup(belt: boolean, reverse: boolean) {
  const design: Blueprint = {
    parts: [
      { id: 'drive', kind: belt ? 'pulleyTorqueHeavy' : 'gearTorqueHeavy', x: 100, y: 100, a: 0 },
      { id: 'load', kind: belt ? 'pulleyLarge' : 'gearSmall', x: belt ? 300 : 156, y: 100, a: 0 },
    ],
    links: [
      {
        id: 'transmission',
        from: reverse ? 'load' : 'drive',
        to: reverse ? 'drive' : 'load',
        length: belt ? 200 : 56,
        type: belt ? 'belt' : 'gear',
      },
    ],
  };
  const world = new World();
  const live = bodies(design);
  const entries = createEntries(world, live);
  connectTransmissions(world, entries, design.links, live);
  return { world, entries, read: transmissionPowerReader(world, entries) };
}

describe('W02 directional transmission power', () => {
  it.each([false, true])('measures drive to load independent of gear link ordering: %s', (reverse) => {
    const { world, entries, read } = setup(false, reverse);
    expect(read()).toEqual([]);
    for (let i = 0; i < 30; i++) {
      const omega = entries[1].body.getAngularVelocity();
      entries[1].body.applyTorque(-Math.sign(omega) * 5, true);
      world.step(STEP);
    }
    const loads = read();
    expect(loads).toHaveLength(1);
    expect(loads[0]).toMatchObject({ sourceId: 'drive', targetId: 'load' });
    expect(loads[0].watts).toBeGreaterThan(MIN_TRANSFER_POWER);
  });

  it('measures transfer across a belt and stops observing a removed constraint', () => {
    const { world, entries, read } = setup(true, false);
    for (let i = 0; i < 30; i++) {
      const omega = entries[1].body.getAngularVelocity();
      entries[1].body.applyTorque(-Math.sign(omega) * 5, true);
      world.step(STEP);
    }
    expect(read()[0]).toMatchObject({ sourceId: 'drive', targetId: 'load' });
    for (let joint = world.getJointList(); joint; joint = joint.getNext()) {
      if (joint.getType() === 'gear-joint') {
        world.destroyJoint(joint);
        break;
      }
    }
    world.step(STEP);
    expect(read()).toEqual([]);
  });
});

import { RevoluteJoint, World } from 'planck';
import { createEntries } from './machine-physics-bodies.ts';
import { toyUpdater } from './machine-toy-physics.ts';
import { describe, expect, it } from 'vitest';
import { bodies, type Kind } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { step } from './machine-physics.ts';
import { physicsResourceUsage } from './machine-physics-resources.ts';
import { reservePhysicsResources } from './machine-resource-budget.ts';

function toyScene(kind: Kind, baitX?: number) {
  const parts = [part('floor', 'longBeam', 480, 335), part('toy', kind, 420, 290)];
  if (baitX !== undefined) parts.push(part('bait', 'toyCheese', baitX, 306));
  return { parts, links: [] };
}

function advance(kind: Kind, ticks: number, baitX?: number) {
  const design = toyScene(kind, baitX);
  const live = bodies(design);
  for (let tick = 0; tick < ticks; tick++) step(live, design.links);
  return { design, live };
}

describe('W03 wind-up toys and animals', () => {
  it('moves carts on two native wheels and reserves the actual physics resources', () => {
    const { design, live } = advance('toyRoadster', 60);
    expect(live[1].x).toBeGreaterThan(450);
    expect(physicsResourceUsage(live)).toEqual(reservePhysicsResources(design));
    expect(advance('toyReverseCart', 60).live[1].x).toBeLessThan(397);
  });

  it('keeps the mice stationary without forward bait and distinguishes their reach', () => {
    expect(advance('baitMouse', 45).live[1].x).toBeCloseTo(420, 1);
    expect(advance('baitMouse', 45, 350).live[1].x).toBeLessThan(425);
    expect(advance('baitMouse', 45, 625).live[1].x).toBeCloseTo(420, 1);
    expect(advance('scoutMouse', 45, 625).live[1].x).toBeGreaterThan(440);
  });

  it('stops spending torque when the clockwork charge runs out', () => {
    const world = new World();
    const entries = createEntries(world, bodies(toyScene('sprintWindup')));
    const update = toyUpdater(world, entries);
    const joints = [world.getJointList(), world.getJointList()?.getNext()];
    expect(joints.every((joint) => joint instanceof RevoluteJoint)).toBe(true);
    const driven = () => joints.every((joint) => (joint as RevoluteJoint).isMotorEnabled());
    for (let tick = 0; tick < 90; tick++) {
      update();
      expect(driven()).toBe(true);
      world.step(1 / 60);
    }
    update();
    expect(joints.every((joint) => !(joint as RevoluteJoint).isMotorEnabled())).toBe(true);
  });

  it('hops only after reaching support and resets predictably', () => {
    const design = toyScene('springJumper');
    function frame() {
      const live = bodies(design);
      const readings = [];
      for (let tick = 0; tick < 80; tick++) {
        step(live, design.links);
        readings.push(live[1].vy);
      }
      return readings;
    }
    const readings = frame();
    expect(readings[0]).toBeGreaterThan(0);
    expect(Math.min(...readings)).toBeLessThan(-120);
    expect(frame()).toEqual(readings);
  });
});

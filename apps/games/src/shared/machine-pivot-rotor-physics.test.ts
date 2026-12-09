import { describe, expect, it } from 'vitest';
import { World } from 'planck';
import { bodies, type Kind } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { createEntries } from './machine-physics-bodies.ts';
import { ratchetUpdater } from './machine-ratchet-physics.ts';

function mount(kind: Kind, gravity = 0) {
  const world = new World({ gravity: { x: 0, y: gravity } });
  const entries = createEntries(world, bodies({ parts: [part('part', kind, 400, 300)], links: [] }));
  const update = ratchetUpdater(entries);
  function advance(ticks: number, torque = 0) {
    for (let tick = 0; tick < ticks; tick++) {
      entries[0].body.applyTorque(torque, true);
      update();
      world.step(1 / 60);
    }
  }
  return { ...entries[0], advance };
}

describe('W03 mounted levers and rotors', () => {
  it('coasts with greater inertia than a pulley of the same diameter', () => {
    const ordinary = mount('pulleyLarge');
    const flywheel = mount('flywheel');
    expect(flywheel.body.getInertia()).toBeGreaterThan(7 * ordinary.body.getInertia());
    ordinary.advance(10, 8);
    flywheel.advance(10, 8);
    expect(flywheel.body.getAngularVelocity()).toBeLessThan(ordinary.body.getAngularVelocity() / 6);
  });

  it('captures a ratchet tooth and prevents backdrive beyond one tooth', () => {
    const ratchet = mount('ratchetPulley');
    ratchet.advance(30, -8);
    expect(ratchet.body.getAngle()).toBeLessThan(-0.7);
    const captured = ratchet.body.getAngle();
    ratchet.advance(110, 8);
    expect(ratchet.body.getAngle()).toBeLessThan(captured + Math.PI / 12 + 0.05);
    expect(ratchet.body.getAngle()).toBeCloseTo(ratchet.axle!.getUpperLimit(), 1);
    expect(Math.abs(ratchet.body.getAngularVelocity())).toBeLessThan(0.03);
  });

  it('opens a door in its allowed direction and stops it at the closed pose', () => {
    const door = mount('narrowSwingDoor');
    door.advance(65, 5);
    expect(door.body.getAngle()).toBeGreaterThan(0.45);
    expect(door.body.getAngle()).toBeLessThan(0.58);
    door.advance(60, -10);
    expect(Math.abs(door.body.getAngle())).toBeLessThan(0.05);
  });

  it('gives the counterweighted lever and end-mounted pendulum opposite gravity torques', () => {
    const lever = mount('heavyCounterLever', 14);
    const pendulum = mount('longPendulum', 14);
    lever.advance(28);
    pendulum.advance(28);
    expect(lever.body.getAngle()).toBeLessThan(-0.2);
    expect(pendulum.body.getAngle()).toBeGreaterThan(0.3);
  });
});

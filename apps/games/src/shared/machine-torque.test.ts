import { describe, expect, it } from 'vitest';
import { World } from 'planck';
import { bodies, PARTS, STEP, type Blueprint, type Kind } from './machine.ts';
import { createEntries } from './machine-physics-bodies.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';

describe('W03 bounded rotor motor torque', () => {
  it('preserves the legacy rating and applies the catalog rating to native motors', () => {
    for (const kind of ['gearDrive', 'gearTorqueLight', 'gearTorqueHeavy'] as const) {
      const world = new World();
      const [entry] = createEntries(world, bodies({ parts: [part('motor', kind, 480, 300)], links: [] }));
      expect(entry.axle?.getMaxMotorTorque()).toBe(PARTS[kind].driveTorque ?? 120);
    }
  });

  it('stalls under load rather than imposing a target velocity regardless of torque', () => {
    const speeds: number[] = [];
    for (const kind of ['gearTorqueLight', 'gearTorqueHeavy'] as const) {
      const world = new World();
      const [entry] = createEntries(world, bodies({ parts: [part('motor', kind, 480, 300)], links: [] }));
      for (let i = 0; i < 120; i++) {
        entry.body.applyTorque(-40, true);
        world.step(STEP);
        expect(Math.abs(entry.axle!.getMotorTorque(1 / STEP))).toBeLessThanOrEqual(PARTS[kind].driveTorque! + 0.001);
      }
      speeds.push(entry.body.getAngularVelocity());
    }
    expect(speeds[0]).toBeLessThan(0);
    expect(speeds[1]).toBeCloseTo(3, 1);
  });

  it.each([true, false])('resolves competing motors by torque, with deterministic reset (gear=%s)', (gear) => {
    function run(kind: Kind) {
      const target = gear ? 'gearDrive' : 'pulleyDrive';
      const design: Blueprint = {
        parts: [part('motor', kind, 480, 300), part('target', target, gear ? 544 : 680, 300)],
        links: [],
      };
      expect(applyEdit(design, -1, { t: 'link', from: 'motor', to: 'target' }, () => 'drive')).toBe(true);
      const live = bodies(design);
      for (let i = 0; i < 180; i++) step(live, design.links);
      return live;
    }
    const weak = run(gear ? 'gearTorqueLight' : 'pulleyTorqueLight');
    const strong = run(gear ? 'gearTorqueHeavy' : 'pulleyTorqueHeavy');
    expect(weak[1].spin).toBeCloseTo(gear ? 3 : -3, 1);
    expect(strong[1].spin).toBeCloseTo(gear ? -3 : 3, 1);
    expect(run(gear ? 'gearTorqueHeavy' : 'pulleyTorqueHeavy')).toEqual(strong);
  });
});

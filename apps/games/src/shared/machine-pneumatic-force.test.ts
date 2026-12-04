import { describe, expect, it } from 'vitest';
import { World } from 'planck';
import { bodies, type Blueprint, type Kind } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { createEntries, PPM } from './machine-physics-bodies.ts';
import { tickPhysics } from './machine-physics-stages.ts';
import { pneumaticUpdater } from './machine-pneumatic-physics.ts';
import { slideJoint } from './machine-linear-physics.ts';

function loadedCylinder(kind: Kind, cylinder: Kind = 'pneumaticPiston') {
  const design: Blueprint = {
    parts: [
      part('source', kind, 100, 400),
      part('piston', cylinder, 400, 400, -Math.PI / 2),
      part('load-a', 'weight', 400, 358),
      part('load-b', 'weight', 400, 306),
    ],
    links: [{ id: 'supply', type: 'hose', from: 'source', to: 'piston', length: 300 }],
  };
  const live = bodies(design);
  const world = new World({ gravity: { x: 0, y: 560 / PPM } });
  const entries = createEntries(world, live);
  const joint = slideJoint(entries[1].body)!;
  const updateFields = pneumaticUpdater(entries, live, design.links);
  let peak = 0;
  for (let tick = 0; tick < 180; tick++) {
    tickPhysics(live, { world, entries, updateFields });
    peak = Math.max(peak, Math.abs(joint.getMotorForce(60)));
  }
  return { peak, piston: live[1] };
}

describe('Pneumatic measured load and force limits', () => {
  it('stalls under excess weight and measures the native motor force at both regulated pressures', () => {
    const weak = loadedCylinder('airCompressor');
    const strong = loadedCylinder('strongCompressor');
    const wide = loadedCylinder('strongCompressor', 'pneumaticLift');
    expect(weak.peak).toBeCloseTo(120, 6);
    expect(strong.peak).toBeCloseTo(240, 6);
    expect(wide.peak).toBeCloseTo(480, 6);
    expect(weak.piston.y).toBeGreaterThan(399);
    expect(strong.piston.y).toBeGreaterThan(249);
    expect(strong.piston.y).toBeLessThan(270);
    expect(wide.piston.y).toBeGreaterThan(279);
    expect(wide.piston.y).toBeLessThan(281);
  });
});

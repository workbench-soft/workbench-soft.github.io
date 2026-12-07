import { describe, expect, it } from 'vitest';
import { World } from 'planck';
import { bodies, PARTS, type Kind } from './machine.ts';
import { createEntries } from './machine-physics-bodies.ts';
import { mechanismContract } from './machine-catalog-contract.ts';
import { catalogExampleCoverage } from './machine-catalog-coverage.ts';
import { soundMaterial } from './machine-sound-material.ts';

function body(kind: Kind) {
  const world = new World();
  return createEntries(world, bodies({ parts: [{ id: 'test', kind, x: 400, y: 300, a: 0 }], links: [] }))[0].body;
}

function slideSpeed(kind: Kind) {
  const world = new World({ gravity: { x: 0, y: 14 } });
  const [cargo] = createEntries(
    world,
    bodies({
      parts: [
        { id: 'cargo', kind: 'crate', x: 400, y: 268, a: 0 },
        { id: 'track', kind, x: 400, y: 300, a: 0 },
      ],
      links: [],
    }),
  );
  cargo.body.setLinearVelocity({ x: 1.5, y: 0 });
  for (let tick = 0; tick < 30; tick++) world.step(1 / 60);
  return Math.abs(cargo.body.getLinearVelocity().x);
}

describe('W03 payload, guide and braking variants', () => {
  it('changes mass, grip and rebound for wooden loads', () => {
    expect(body('woodBall').getMass()).toBeLessThan(body('ball').getMass());
    expect(body('hardwoodCube').getMass()).toBeLessThan(body('crate').getMass());
    expect(body('hardwoodCube').getFixtureList()!.getFriction()).toBeGreaterThan(
      body('crate').getFixtureList()!.getFriction(),
    );
    expect(soundMaterial('woodBall')).toBe('wood');
    expect(soundMaterial('hardwoodCube')).toBe('wood');
  });

  it('changes physical guide reach and clearance, not just the label', () => {
    expect(mechanismContract('extendedRail').geometry).toEqual({ shape: 'box', width: 280, height: 16, unit: 'px' });
    expect(mechanismContract('thinGuide').geometry).toEqual({ shape: 'box', width: 150, height: 8, unit: 'px' });
    expect(body('extendedRail').isStatic()).toBe(true);
    expect(body('thinGuide').isStatic()).toBe(true);
  });

  it('uses real fixture friction and restitution and slows sliding cargo', () => {
    const iceSpeed = slideSpeed('ice');
    expect(iceSpeed).toBeGreaterThan(0.4);
    for (const kind of ['rubberBrake', 'feltBrake'] as const) {
      const fixture = body(kind).getFixtureList()!;
      expect(fixture.getFriction()).toBeGreaterThan(PARTS.grip.friction!);
      expect(fixture.getRestitution()).toBeLessThan(PARTS.grip.restitution!);
      expect(slideSpeed(kind)).toBeLessThan(iceSpeed / 2);
    }
    expect(soundMaterial('rubberBrake')).toBe('rubber');
    expect(soundMaterial('feltBrake')).toBe('soft');
  });

  it('covers every new stable kind with an actual locked or solution part', () => {
    const coverage = catalogExampleCoverage();
    for (const kind of ['woodBall', 'hardwoodCube', 'extendedRail', 'thinGuide', 'rubberBrake', 'feltBrake']) {
      expect(coverage.entries.find((entry) => entry.kind === kind)?.missions.length).toBeGreaterThan(0);
    }
  });
});

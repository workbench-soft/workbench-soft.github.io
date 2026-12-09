import { describe, expect, it } from 'vitest';
import { World } from 'planck';
import { bodies, PARTS, type Kind } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { configureOneWayGuides } from './machine-one-way-guide.ts';
import { collisionOverlap } from './machine-collision-overlap.ts';
import { createEntries, PPM } from './machine-physics-bodies.ts';
import { physicsResourceUsage } from './machine-physics-resources.ts';
import { reservePhysicsResources } from './machine-resource-budget.ts';
import { step } from './machine-physics.ts';

function scene(kind: Kind, angle = 0, cargoY = 180, cargo = 'ball' as Kind) {
  return { parts: [part('guide', kind, 400, 300, angle), part('cargo', cargo, 400, cargoY)], links: [] };
}

function advance(world: World, count: number) {
  for (let tick = 0; tick < count; tick++) world.step(1 / 60);
}

describe('W03 expanded collision geometry', () => {
  it('leaves real openings in rings and rotated tunnels', () => {
    const ring = part('ring', 'steelRing', 400, 300, 0.3);
    const peg = part('peg', 'peg', 400, 300);
    expect(collisionOverlap(ring, peg)).toBe(false);
    expect(collisionOverlap(ring, { ...peg, x: 424 })).toBe(true);

    const design = scene('ballTunnel', Math.PI / 2);
    const [guide, ball] = design.parts;
    expect(collisionOverlap(guide, ball)).toBe(false);
    expect(collisionOverlap(guide, { ...ball, x: 420, y: 300 })).toBe(true);
    const world = new World({ gravity: { x: 0, y: 14 } });
    const [, cargo] = createEntries(world, bodies(design));
    advance(world, 60);
    expect(cargo.body.getPosition().x * PPM).toBeCloseTo(400, 5);
    expect(cargo.body.getPosition().y * PPM).toBeGreaterThan(425);
  });

  it('places the loaded blocks’ centres of mass inside opposite ends', () => {
    const world = new World();
    for (const kind of ['offsetWeightLeft', 'offsetWeightRight'] as const) {
      const [entry] = createEntries(world, bodies(scene(kind)));
      expect(entry.body.getLocalCenter().x * PPM).toBeCloseTo(PARTS[kind].massOffsetX!, 8);
      expect(entry.body.getInertia()).toBeGreaterThan(0);
    }
  });

  it('admits cargo from under the one-way shelf and supports it on return', () => {
    const world = new World({ gravity: { x: 0, y: 14 } });
    const entries = createEntries(world, bodies(scene('oneWayShelf', 0, 355)));
    configureOneWayGuides(world, entries);
    const cargo = entries[1].body;
    cargo.setLinearVelocity({ x: 0, y: -10 });
    advance(world, 27);
    expect(cargo.getPosition().y * PPM).toBeLessThan(250);
    advance(world, 150);
    expect(cargo.getPosition().y * PPM).toBeCloseTo(272, 0);
  });

  it('rotates the one-way direction with the shelf', () => {
    const world = new World({ gravity: { x: 0, y: 14 } });
    const entries = createEntries(world, bodies(scene('oneWayShelf', Math.PI)));
    configureOneWayGuides(world, entries);
    advance(world, 65);
    expect(entries[1].body.getPosition().y * PPM).toBeGreaterThan(350);
  });

  it('compresses and re-centres the spring plate within its travel and reserves both joints', () => {
    const world = new World();
    const [plate] = createEntries(world, bodies(scene('dampedBumper')));
    plate.body.applyLinearImpulse({ x: 0, y: 8 }, plate.body.getWorldCenter(), true);
    advance(world, 5);
    const moved = plate.body.getPosition().y * PPM;
    expect(moved).toBeGreaterThan(301);
    expect(moved).toBeLessThan(342);
    advance(world, 100);
    expect(plate.body.getPosition().y * PPM).toBeCloseTo(300, 0);
    const design = scene('springBumper');
    const live = bodies(design);
    step(live, design.links);
    const reserved = reservePhysicsResources(design);
    expect(reserved).toEqual({ schemaVersion: 1, parts: 2, bodies: 3, constraints: 2 });
    expect(physicsResourceUsage(live)).toEqual(reserved);
  });
});

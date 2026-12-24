import { World } from 'planck';
import { beforeAll, describe, expect, it } from 'vitest';
import { createEntries, PPM } from '../machine-physics-bodies.ts';
import { bodies, PARTS, type Blueprint, type Kind } from '../machine.ts';
import { BALLAST_KINDS, BALLAST_POSE, ballastFixture } from './spatial-ballast-fixture.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { fixtureHashes } from './spatial-fixtures.ts';
import { spatialSimulation, stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const alone = (kind: Kind): Blueprint => ({
  space: 'spatial',
  parts: [{ id: 'part', kind, x: 480, y: 300, z: 60, a: 0, q: BALLAST_POSE }],
  links: [],
});

// How far the centre of mass falls, in px. Negative means it rises.
function drop(design: Blueprint, ticks: number) {
  const live = bodies(design);
  const { body } = spatialSimulation(live).entries.find(({ model }) => model.id === 'part')!;
  const before = body.worldCom().y;
  for (let tick = 0; tick < ticks; tick++) stepSpatial(live);
  return (body.worldCom().y - before) * PPM;
}

describe('spatial ballast', () => {
  it.each(BALLAST_KINDS)('gives %s the planar mass, centre and inertia', (kind) => {
    const design = alone(kind);
    expect(spatialDesignIssue(design)).toBeUndefined();
    const { body } = spatialSimulation(bodies(design)).entries[0]!;
    const flat = createEntries(new World(), bodies(design))[0]!.body;
    const offset = PARTS[kind].massOffsetX! / PPM;
    expect(body.localCom().x).toBeCloseTo(offset, 5);
    expect(body.mass()).toBeCloseTo(flat.getMass(), 4);
    expect(body.principalInertia().z).toBeCloseTo(flat.getInertia() - flat.getMass() * offset ** 2, 4);
  });

  it.each(BALLAST_KINDS.slice(2))('lets the heavy side of the tilted %s swing down', (kind) => {
    expect(drop(alone(kind), 28)).toBeGreaterThan(5);
  });

  it('lifts the counterweight when cargo lands on the light arm', () => {
    const design = alone('lightCounterLever');
    design.parts.push({ id: 'cargo', kind: 'weight', x: 520, y: 260, z: 43, a: 0, q: BALLAST_POSE });
    expect(drop(design, 30)).toBeLessThan(-5);
  });

  it('continues the same swing after a snapshot', () => {
    expect(fixtureHashes(ballastFixture, [15, 45])).toEqual(fixtureHashes(ballastFixture));
  });
});

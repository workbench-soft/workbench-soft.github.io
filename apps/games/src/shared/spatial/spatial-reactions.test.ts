import { beforeAll, describe, expect, it } from 'vitest';
import { partStates } from '../machine-part-state.ts';
import { bodies, type Blueprint, type Body, type Kind, type Link } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { at, bothWorlds, intoDepth } from './spatial-parity.ts';
import { reactionsFixture } from './spatial-reactions-fixture.ts';
import { positionHash } from './spatial-snapshot.ts';
import { spatialSimulation, stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const design = (parts: Blueprint['parts'], links: Link[] = []): Blueprint => ({ parts, links });
const belt: Link = { id: 'belt', from: 'wheel', to: 'fan', type: 'belt', length: 0 };

function run(flat: Blueprint, ticks: number): Body[] {
  const deep = intoDepth(flat);
  expect(spatialDesignIssue(deep)).toBeUndefined();
  const live = bodies(deep);
  for (let tick = 0; tick < ticks; tick++) stepSpatial(live, deep.links);
  return live;
}

// Turned into depth, a part's hinge points along the negative x axis.
const spin = (live: Body[], id: string) =>
  -spatialSimulation(live)
    .entries.find(({ model }) => model.id === id)!
    .body.angvel().x;

const crank = (switchOn: boolean) => design([at('part', 'handCrank', 400, 300, 0, { switchOn })]);
const windy = (kind: Kind, links: Link[]) =>
  design([at('wheel', 'runnerWheel', 400, 300), at('fan', 'beltFan', 520, 300), at('part', kind, 640, 300)], links);

describe('spatial impacts', () => {
  it('speeds a super ball up at each bounce', () => {
    const drop = design([at('ball', 'superBall', 400, 200), at('floor', 'beam', 400, 500)]);
    const { flat, deep } = bothWorlds(drop, 100)('ball');
    expect(Math.abs(deep.y - flat.y)).toBeLessThan(12);
  });

  it('turns a rebound off a scatter bumper like in 2D', () => {
    const drop = design([at('bumper', 'scatterBumper', 400, 400), at('ball', 'marble', 392, 200)]);
    const { flat, deep } = bothWorlds(drop, 60)('ball');
    expect(Math.hypot(deep.along - flat.along, deep.y - flat.y)).toBeLessThan(20);
  });

  it.each(['vase', 'aquarium'] as const)('breaks a dropped %s and leaves a gentle one whole', (kind) => {
    const from = (y: number) => run(design([at('part', kind, 400, y), at('floor', 'beam', 400, 520)]), 60);
    expect(partStates(from(300), 'part')).toContain('broken');
    expect(partStates(from(480), 'part')).toEqual([]);
  });

  it('drops a broken bird cage from its mount', () => {
    const live = run(design([at('cage', 'birdCage', 400, 400), at('ball', 'steel', 400, 100)]), 90);
    expect(partStates(live, 'cage')).toContain('broken');
    expect(live.find(({ id }) => id === 'cage')!.y).toBeGreaterThan(450);
  });
});

describe('spatial belt runners', () => {
  it('turns a hand crank only while it is switched on', () => {
    expect(spin(run(crank(true), 60), 'part')).toBeCloseTo(-3, 1);
    expect(spin(run(crank(false), 60), 'part')).toBeCloseTo(0, 5);
  });

  it('runs a bumped mouse motor until its charge is spent', () => {
    const drop = design([at('mouse', 'bumpRunner', 400, 300), at('ball', 'marble', 390, 150)]);
    expect(spin(run(drop, 30), 'mouse')).toBeCloseTo(0, 5);
    expect(spin(run(drop, 200), 'mouse')).toBeCloseTo(-4, 1);
    expect(Math.abs(spin(run(drop, 400), 'mouse'))).toBeLessThan(3.5);
  });

  it('blows with a belt fan and turns a windmill in its stream', () => {
    expect(run(windy('beachBall', [belt]), 30).find(({ id }) => id === 'part')!.z).toBeGreaterThan(700);
    expect(run(windy('beachBall', []), 30).find(({ id }) => id === 'part')!.z).toBeCloseTo(640, 1);
    expect(spin(run(windy('windmill', [belt]), 120), 'part')).toBeLessThan(-1);
  });
});

it('gives the same reactions whatever the order of the parts', () => {
  expect(spatialDesignIssue(reactionsFixture)).toBeUndefined();
  const { parts, links } = reactionsFixture;
  const runs = [parts, parts.toReversed()].map((order) => bodies({ space: 'spatial', parts: order, links }));
  for (let tick = 0; tick < 300; tick++) for (const live of runs) stepSpatial(live, links);
  expect(positionHash(runs[1]!)).toBe(positionHash(runs[0]!));
});

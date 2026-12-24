import { beforeAll, describe, expect, it } from 'vitest';
import { hasState } from '../machine-part-state.ts';
import { bodies, type Blueprint, type Kind } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { mechanismsFixture } from './spatial-mechanisms-fixture.ts';
import { at, bothWorlds, intoDepth, wire } from './spatial-parity.ts';
import { positionHash } from './spatial-snapshot.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const alone = (kind: Kind, a = 0): Blueprint => ({ parts: [at('part', kind, 400, 300, a)], links: [] });
const wired = (kind: Kind, switchOn = true): Blueprint => ({
  parts: [at('switch', 'manualSwitch', 900, 300, 0, { switchOn }), at('part', kind, 400, 300)],
  links: [wire('switch', 'part')],
});
const withBall = (kind: Kind, x: number, y: number): Blueprint => ({
  parts: [at('part', kind, 400, 300), at('ball', 'marble', x, y)],
  links: [],
});

/** How far apart, in px, the two worlds leave a part. Fails when the part never moved. */
function gap(design: Blueprint, id: string, ticks: number) {
  expect(spatialDesignIssue(intoDepth(design))).toBeUndefined();
  const { flat, deep } = bothWorlds(design, ticks)(id);
  const start = design.parts.find((part) => part.id === id)!;
  expect(Math.hypot(deep.along - start.x, deep.y - start.y)).toBeGreaterThan(8);
  return Math.hypot(deep.along - flat.along, deep.y - flat.y);
}

const LATCHED = ['releaseLatch', 'finishFlag', 'trapdoor', 'latchHammer'] as const;
const POWERED = [...LATCHED, 'springCatapult', 'longCatapult', 'springGlove'] as const;

describe('spatial mechanisms turned into depth', () => {
  it.each(POWERED)('moves a powered %s like the planar part', (kind) => {
    expect(gap(wired(kind), 'part', 20)).toBeLessThan(8);
  });

  it.each(LATCHED)('holds %s until its input is HIGH', (kind) => {
    const { deep } = bothWorlds(wired(kind, false), 60)('part');
    expect(deep.along).toBeCloseTo(400, 3);
    expect(deep.y).toBeCloseTo(300, 3);
  });

  it('cycles a pusher and a lift between their stops', () => {
    expect(gap(alone('cyclingPusher'), 'part', 100)).toBeLessThan(3);
    expect(gap(alone('cyclingLift', -Math.PI / 2), 'part', 150)).toBeLessThan(3);
    const { deep } = bothWorlds(alone('cyclingPusher'), 160)('part');
    expect(deep.along).toBeLessThan(410);
  });

  it.each(['springBumper', 'dampedBumper'] as const)('stops a falling ball on %s', (kind) => {
    expect(gap(withBall(kind, 400, 200), 'ball', 60)).toBeLessThan(3);
  });

  it.each(['ball', 'rubber', 'marble', 'steel'] as const)('bounces %s off a beam as high as in 2D', (kind) => {
    const design = { parts: [at('ball', kind, 400, 200), at('floor', 'beam', 400, 500)], links: [] };
    const { flat, deep } = bothWorlds(design, 85)('ball');
    expect(Math.abs(deep.y - flat.y)).toBeLessThan(12);
  });

  it('lifts a balloon and drops a beach ball slowly', () => {
    expect(gap(alone('balloon'), 'part', 30)).toBeLessThan(5);
    expect(gap(alone('beachBall'), 'part', 60)).toBeLessThan(5);
  });

  it('pushes a marble along a rush pipe', () => {
    expect(gap(withBall('rushPipe', 360, 300), 'ball', 40)).toBeLessThan(12);
  });

  it('marks the part that a glove hits', () => {
    const design = intoDepth(wired('springGlove'));
    design.parts.push(...intoDepth({ parts: [at('crate', 'crate', 480, 300)], links: [] }).parts);
    const live = bodies(design);
    for (let tick = 0; tick < 30; tick++) stepSpatial(live, design.links);
    expect(hasState(live, 'crate', 'hit')).toBe(true);
  });

  it('gives the same run whatever the order of the parts', () => {
    expect(spatialDesignIssue(mechanismsFixture)).toBeUndefined();
    const { parts, links } = mechanismsFixture;
    const runs = [parts, parts.toReversed()].map((order) => bodies({ space: 'spatial', parts: order, links }));
    for (let tick = 0; tick < 300; tick++) for (const live of runs) stepSpatial(live, links);
    expect(positionHash(runs[1]!)).toBe(positionHash(runs[0]!));
  });
});

import { beforeAll, describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Kind } from '../machine.ts';
import { makeConnection } from '../machine-wires.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue, spatialSupport } from './spatial-catalog.ts';
import { at, bothWorlds, intoDepth, wire } from './spatial-parity.ts';
import { positionHash } from './spatial-snapshot.ts';
import { winchesFixture } from './spatial-winches-fixture.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

function lift(winch: Kind, load: Kind, switchOn?: boolean): Blueprint {
  const parts = [at('winch', winch, 480, 100), at('load', load, 480, 300)];
  const links: Blueprint['links'] = [{ id: 'rope', from: 'winch', to: 'load', length: 200, type: 'rope' }];
  if (switchOn === undefined) return { parts, links };
  return {
    parts: [...parts, at('switch', 'manualSwitch', 700, 100, 0, { switchOn })],
    links: [...links, wire('switch', 'winch')],
  };
}

const y = (on?: boolean) => bothWorlds(lift('reversibleWinch', 'weight', on), 240)('load').deep.y;

describe('spatial winches', () => {
  it.each([
    ['lightWinch', 'ball', undefined],
    ['lightWinch', 'weight', undefined],
    ['heavyWinch', 'weight', undefined],
    ['reversibleWinch', 'weight', undefined],
    ['reversibleWinch', 'weight', true],
    ['reversibleWinch', 'weight', false],
  ] as const)('moves a load on %s with %s like in 2D (wire: %s)', (winch, load, on) => {
    const design = lift(winch, load, on);
    expect(spatialDesignIssue(intoDepth(design))).toBeUndefined();
    const { flat, deep } = bothWorlds(design, 240)('load');
    expect(Math.abs(deep.y - flat.y)).toBeLessThan(4);
  });

  it('lifts, holds and lowers by its wire', () => {
    expect(y(true)).toBeLessThan(220);
    expect(Math.abs(y() - 300)).toBeLessThan(40);
    expect(y(false)).toBeGreaterThan(400);
  });

  it('keeps hoists out of 3D, because their two loads need a planar link', () => {
    for (const kind of ['liftingBlock', 'ratioLift'] as const)
      expect(spatialSupport(kind)).toEqual({ state: 'planned', reason: 'winch' });
  });

  it('gives the same run whatever the order of the parts', () => {
    expect(spatialDesignIssue(winchesFixture)).toBeUndefined();
    const { parts, links } = winchesFixture;
    const runs = [parts, parts.toReversed()].map((order) => bodies({ space: 'spatial', parts: order, links }));
    for (let tick = 0; tick < 300; tick++) for (const live of runs) stepSpatial(live, links);
    expect(positionHash(runs[1]!)).toBe(positionHash(runs[0]!));
  });
});

describe('links between depths', () => {
  it('holds a load that hangs at another depth than its anchor', () => {
    const parts = [at('anchor', 'ropeAnchor', 300, 300, 0, { z: 60 }), at('load', 'ball', 300, 340, 0, { z: 180 })];
    const link = makeConnection(parts[0]!, parts[1]!, [], 0, 'rope', parts, undefined, 'spatial')!;
    expect(link.length).toBeCloseTo(Math.hypot(40, 120), 5);
    const live = bodies({ space: 'spatial', parts, links: [link] });
    for (let tick = 0; tick < 240; tick++) stepSpatial(live, [link]);
    const load = live.find(({ id }) => id === 'load')!;
    expect(load.y).toBeLessThan(300 + link.length + 2);
  });

  it('starts a spring at rest at another depth than its anchor', () => {
    const parts = [at('anchor', 'softSpring', 300, 300, 0, { z: 60 }), at('load', 'ball', 300, 340, 0, { z: 180 })];
    const link = makeConnection(parts[0]!, parts[1]!, [], 0, 'spring', parts, undefined, 'spatial');
    expect(link?.length).toBeCloseTo(Math.hypot(40, 120), 5);
  });
});

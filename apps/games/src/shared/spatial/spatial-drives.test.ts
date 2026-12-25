import { beforeAll, describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Link } from '../machine.ts';
import { mechanicalRunIssue } from '../machine-run-validation.ts';
import { makeConnection } from '../machine-wires.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { at, bothWorlds, intoDepth } from './spatial-parity.ts';
import { spatialSimulation, stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const link = (from: string, to: string, type: Link['type'], length: number): Link => ({
  id: from + to,
  from,
  to,
  type,
  length,
});
function rackDrive(angle: number, side = 1): Blueprint {
  const [x, y] = [480 - side * 44 * Math.sin(angle), 300 + side * 44 * Math.cos(angle)];
  return {
    parts: [at('rack', 'rackRail', 480, 300, angle), at('pinion', 'gearDrive', x, y)],
    links: [link('pinion', 'rack', 'rack', 44)],
  };
}

describe('rack and pinion in depth', () => {
  it.each([0, 0.6, Math.PI])('moves the rack at angle %s like in 2D and holds it at its end', (angle) => {
    const design = rackDrive(angle);
    expect(spatialDesignIssue(intoDepth(design))).toBeUndefined();
    expect(mechanicalRunIssue(intoDepth(design), -1)).toBeUndefined();
    for (const ticks of [20, 180]) {
      const { flat, deep } = bothWorlds(design, ticks)('rack');
      expect(Math.hypot(deep.along - flat.along, deep.y - flat.y)).toBeLessThan(6);
    }
  });

  it('pushes the other way from the other side, against the closed end', () => {
    const { deep } = bothWorlds(rackDrive(0, -1), 120)('rack');
    expect(Math.abs(deep.along - 480)).toBeLessThan(2);
  });

  it('stops the motor and every gear before it when the rack is at its end', () => {
    const parts = [
      at('rack', 'rackRail', 480, 300, 0, { z: 0 }),
      at('pinion', 'gearLarge', 480, 358, 0, { z: 0 }),
      at('motor', 'gearDrive', 480, 438, 0, { z: 0 }),
    ];
    const links = [link('pinion', 'rack', 'rack', 58), link('motor', 'pinion', 'gear', 80)];
    const live = bodies({ space: 'spatial', parts, links });
    for (let tick = 0; tick < 400; tick++) stepSpatial(live, links);
    expect(Math.abs(live[0]!.x - 480)).toBeLessThan(121);
    const turns = () => spatialSimulation(live).entries.map(({ body }) => body.rotation().z);
    const before = turns();
    for (let tick = 0; tick < 60; tick++) stepSpatial(live, links);
    turns().forEach((z, i) => expect(Math.abs(z - before[i]!)).toBeLessThan(0.02));
  });

  it('links a rack at the depth of its pinion only', () => {
    const [rack, pinion] = [at('rack', 'rackRail', 0, 0, 0, { z: 40 }), at('gear', 'gearDrive', 0, 44, 0, { z: 40 })];
    const join = (z: number) => makeConnection(rack, { ...pinion, z }, [], -1, 'r', undefined, undefined, 'spatial');
    expect(join(40)).toMatchObject({ type: 'rack', length: 44 });
    expect(join(60)).toBeUndefined();
  });
});

describe('ratchet and chain in depth', () => {
  it.each([
    [-3, -13, -6],
    [3, -0.05, 0.05],
  ])('lets a motor at %s rad/s turn the ratchet counterclockwise only', (driveSpeed, least, most) => {
    const parts = [at('motor', 'pulleyDrive', 300, 300, 0, { driveSpeed }), at('ratchet', 'ratchetPulley', 450, 300)];
    const live = bodies({ parts, space: 'spatial', links: [] });
    const links = [link('motor', 'ratchet', 'belt', 150)];
    let turned = 0;
    for (let tick = 0; tick < 240; tick++) {
      stepSpatial(live, links);
      turned += live[1]!.spin / 60;
    }
    expect(turned).toBeGreaterThan(least);
    expect(turned).toBeLessThan(most);
  });

  it('hangs a load on a chain like in 2D', () => {
    const parts = [
      at('hook', 'ropeAnchor', 300, 100),
      at('a', 'chainBead', 340, 100),
      at('b', 'chainBead', 380, 100),
      at('load', 'ball', 420, 100),
    ];
    const links = [link('hook', 'a', 'rope', 40), link('a', 'b', 'rope', 40), link('b', 'load', 'rope', 40)];
    expect(spatialDesignIssue(intoDepth({ parts, links }))).toBeUndefined();
    const { flat, deep } = bothWorlds({ parts, links }, 45)('load');
    expect(Math.hypot(deep.along - flat.along, deep.y - flat.y)).toBeLessThan(8);
  });
});

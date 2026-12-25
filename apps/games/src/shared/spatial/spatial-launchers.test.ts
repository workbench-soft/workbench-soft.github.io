import { beforeAll, describe, expect, it } from 'vitest';
import { hasState } from '../machine-part-state.ts';
import { bodies, type Blueprint, type Body, type Link, type Part } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { at, bothWorlds, intoDepth, wire } from './spatial-parity.ts';
import { positionHash, restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const floor = at('floor', 'longBeam', 400, 400);
const cannon = (more: Partial<Part> = {}) => at('c', 'cannon', 300, 377, 0, more);
const lit: [Part, Link] = [at('s', 'manualSwitch', 120, 300, 0, { switchOn: true }), wire('s', 'c')];
const find = (live: Body[], id: string) => live.find((part) => part.id === id);

function deep(design: Blueprint, ticks: number) {
  const turned = intoDepth(design);
  expect(spatialDesignIssue(turned)).toBeUndefined();
  const live = bodies(turned);
  for (let tick = 0; tick < ticks; tick++) stepSpatial(live, turned.links);
  return live;
}

describe('G02 launchers in depth', () => {
  it('fires one ball along the barrel as in 2D and kicks back', () => {
    const design = { parts: [floor, cannon(), lit[0]], links: [lit[1]] };
    const both = bothWorlds(design, 30);
    const { flat, deep: shot } = both('c-shot');
    expect(shot.along).toBeGreaterThan(420);
    expect(Math.hypot(shot.along - flat.along, shot.y - flat.y)).toBeLessThan(6);
    expect(both('c').deep.along).toBeLessThan(300);
    const live = deep(design, 90);
    expect(live.filter(({ id }) => id.endsWith('-shot'))).toHaveLength(1);
    expect(hasState(live, 'c-shot', 'launched')).toBe(true);
  });

  it('fires from a flame at the touch-hole, not before', () => {
    expect(find(deep({ parts: [floor, cannon()], links: [] }, 60), 'c-shot')).toBeUndefined();
    const live = deep({ parts: [floor, cannon(), at('candle', 'candle', 258, 372)], links: [] }, 60);
    expect(find(live, 'c-shot')).toBeDefined();
  });

  it('aims by the elevation and marks what the shot hits', () => {
    const parts = [floor, cannon({ launchAngle: 0, launchSpeed: 500 }), at('crate', 'crate', 520, 368), lit[0]];
    const live = deep({ parts, links: [lit[1]] }, 90);
    expect([hasState(live, 'crate', 'hit'), hasState(live, 'c', 'hit')]).toEqual([true, false]);
  });

  it('fires a toy gun when its rope goes taut', () => {
    const parts = [at('g', 'toyGun', 300, 200), at('b', 'ball', 300, 240)];
    expect(find(deep({ parts, links: [] }, 60), 'g-shot')).toBeUndefined();
    const live = deep({ parts, links: [{ id: 'r', from: 'g', to: 'b', length: 80, type: 'rope' }] }, 60);
    expect(find(live, 'g-shot')?.kind).toBe('marble');
  });

  it('goes on from a snapshot taken after the shot like the run that never stopped', () => {
    const { parts, links } = intoDepth({ parts: [floor, cannon(), lit[0]], links: [lit[1]] });
    const runs = [0, 1].map(() => bodies({ space: 'spatial', parts, links }));
    for (let tick = 0; tick < 40; tick++) for (const live of runs) stepSpatial(live, links);
    restoreSpatialSnapshot(runs[1]!, takeSpatialSnapshot(runs[1]!), links);
    for (let tick = 0; tick < 60; tick++) for (const live of runs) stepSpatial(live, links);
    expect(positionHash(runs[1]!)).toBe(positionHash(runs[0]!));
  });
});

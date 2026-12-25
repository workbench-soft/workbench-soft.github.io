import { beforeAll, describe, expect, it } from 'vitest';
import { fireMark } from '../machine-fire-state.ts';
import { hasState } from '../machine-part-state.ts';
import { bodies, type Body, type Link, type Part } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { at, bothWorlds, intoDepth, wire } from './spatial-parity.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

/** Runs a flat scene turned a quarter into depth, where nothing can lean on the sheet. */
function deep(parts: Part[], ticks: number, links: Link[] = []) {
  const design = intoDepth({ parts, links });
  expect(spatialDesignIssue(design)).toBeUndefined();
  const live = bodies(design);
  for (let tick = 0; tick < ticks; tick++) stepSpatial(live, links);
  return live;
}

describe('G01 fire and blasts in depth', () => {
  it('lights a candle, spreads by touch along a fuse and fires the dynamite at its end', () => {
    const parts = [
      at('c', 'candle', 200, 400),
      at('f', 'fuse', 275, 378),
      at('d', 'dynamite', 350, 366),
      at('far', 'fuse', 600, 375),
      at('floor', 'beam', 440, 400),
      at('crate', 'crate', 440, 368),
    ];
    const early = deep(parts, 30);
    expect(['c', 'f', 'far', 'd'].map((id) => fireMark(early, id))).toEqual([
      'burning',
      'burning',
      undefined,
      undefined,
    ]);
    const late = deep(parts, 400);
    expect(['f', 'd', 'crate', 'floor'].map((id) => fireMark(late, id))).toEqual([
      'spent',
      'broken',
      'broken',
      undefined,
    ]);
    expect(hasState(late, 'd', 'exploded')).toBe(true);
  });

  it('explodes dynamite from a detonator and nitro on a hard landing only', () => {
    const press = [at('det', 'detonator', 200, 500), at('w', 'ball', 200, 430), at('d', 'dynamite', 500, 480)];
    expect(fireMark(deep(press, 120, [wire('det', 'd')]), 'd')).toBe('broken');
    const floor = at('floor', 'beam', 300, 560);
    expect(fireMark(deep([at('n', 'nitro', 300, 100), floor], 120), 'n')).toBe('broken');
    expect(fireMark(deep([at('n', 'nitro', 300, 527), floor], 120), 'n')).toBeUndefined();
  });

  it('strikes a match and a flint like the planar world', () => {
    const match = [at('m', 'match', 300, 400), at('floor', 'beam', 300, 412), at('ball', 'steel', 300, 200)];
    expect(fireMark(deep(match, 90), 'm')).toBe('burning');
    const flint = [at('s', 'flint', 300, 400), at('f', 'fuse', 300, 440), at('ball', 'steel', 300, 200)];
    expect(fireMark(deep(flint, 90), 'f')).toBe('burning');
  });

  it('flies a rocket along its nose as in 2D', () => {
    const { flat, deep: up } = bothWorlds(
      { parts: [at('r', 'rocket', 300, 470), at('c', 'candle', 300, 520)], links: [] },
      60,
    )('r');
    expect(up.y).toBeLessThan(440);
    expect(Math.abs(up.y - flat.y)).toBeLessThan(15);
  });

  it('pushes a loose body away in depth', () => {
    const live = deep([at('k', 'powderKeg', 300, 400), at('c', 'candle', 300, 448), at('b', 'ball', 420, 400)], 90);
    expect((live.find(({ id }) => id === 'b') as Body & { z: number }).z).toBeGreaterThan(440);
  });
});

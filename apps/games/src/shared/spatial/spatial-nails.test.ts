import { beforeAll, describe, expect, it } from 'vitest';
import { constructionBlocker } from '../machine-construction-blocker.ts';
import { bodies, type Blueprint, type Body } from '../machine.ts';
import { NAIL_MISSIONS } from '../machine-nail-missions.ts';
import { makeRope } from '../machine-rope-rules.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { at, bothWorlds, intoDepth } from './spatial-parity.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

function spatial(parts: Blueprint['parts'], ticks: number, links: Blueprint['links'] = []) {
  const design: Blueprint = { space: 'spatial', parts, links };
  expect(spatialDesignIssue(design)).toBeUndefined();
  const live = bodies(design);
  for (let tick = 0; tick < ticks; tick++) stepSpatial(live, links);
  return (id: string) => live.find((part) => part.id === id) as Body & { z: number };
}

describe('G05 nails in depth', () => {
  it('swings a nailed plank like the planar world, turned a quarter into depth', () => {
    const design = { parts: [at('plank', 'plank', 400, 250), at('nail', 'nail', 340, 250)], links: [] };
    const { flat, deep } = bothWorlds(design, 40)('plank');
    expect(Math.hypot(deep.along - 340, deep.y - 250)).toBeCloseTo(60, 0);
    expect(Math.hypot(deep.along - flat.along, deep.y - flat.y)).toBeLessThan(4);
  });

  it('turns a plank about a nail that points up, and holds only what the shaft goes through', () => {
    const up = [Math.SQRT1_2, 0, 0, Math.SQRT1_2] as [number, number, number, number];
    const flat = spatial(
      [
        at('plank', 'plank', 400, 250, 0, { z: 0, q: up }),
        at('nail', 'nail', 320, 240, 0, { z: 0, q: up }),
        at('loose', 'plank', 400, 250, 0, { z: 60, q: up }),
      ],
      60,
    );
    expect(flat('plank').y).toBeCloseTo(250, 0);
    expect(flat('loose').y).toBeGreaterThan(300);
  });

  it('ties a rope to the near end of a plank', () => {
    const parts = [
      at('plank', 'plank', 400, 300, 0, { z: 30 }),
      at('nail', 'nail', 306, 300, 0, { z: 30 }),
      at('anchor', 'ropeAnchor', 500, 220, 0, { z: 30 }),
    ];
    const plank = spatial(parts, 120, [makeRope(parts[2]!, parts[0]!, [], 1, 'rope')!])('plank');
    expect(plank.a).toBeLessThan(0.6);
    expect(spatial(parts, 120)('plank').a).toBeGreaterThan(1);
  });

  it('lets a nail stand inside a plank, but not two planks inside each other', () => {
    const { parts } = intoDepth({ parts: [...NAIL_MISSIONS[0]!.level.parts, at('nail', 'nail', 340, 250)], links: [] });
    const plank = parts.find(({ kind }) => kind === 'plank')!;
    const nail = parts.find(({ kind }) => kind === 'nail')!;
    expect(constructionBlocker({ space: 'spatial', parts }, [nail])).toBeUndefined();
    expect(constructionBlocker({ space: 'spatial', parts }, [{ ...plank, id: 'twin' }])?.id).toBe(plank.id);
  });
});

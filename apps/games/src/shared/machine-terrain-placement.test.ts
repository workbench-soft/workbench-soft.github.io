import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Blueprint, Part } from './machine.ts';
import type { Level } from './machine-level-types.ts';
import * as levels from './machine-levels.ts';
import { applyEdit } from './machine-commands.ts';
import { placementRejection, editPlacementCode } from './machine-terrain-edit.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { remaining } from './machine-inventory.ts';

const LEVEL: Level = {
  title: 'Niche',
  description: 'Seat the bumper.',
  budget: 3,
  inventory: { bumper: 1, beam: 2 },
  mustUseAll: true,
  parts: [
    { id: 'challenge-ball', kind: 'ball', x: 120, y: 200, a: 0 },
    { id: 'challenge-arm', kind: 'beam', x: 600, y: 120, a: 0 },
  ],
  goals: [{ id: 'challenge-ball', kind: 'hole', x: 700, y: 500 }],
  terrain: [{ id: 'block', shape: 'box', material: 'stone', x: 400, y: 600, size: { w: 120, h: 40 } }],
  zones: [{ id: 'keep-out', kind: 'noBuild', x: 700, y: 300, size: { w: 120, h: 120 } }],
  tunnels: [
    {
      id: 'tube',
      path: [
        { x: 100, y: 300 },
        { x: 500, y: 300 },
      ],
      inner: { w: 60, h: 60 },
      wall: 16,
      niches: [{ at: 200, side: 'right', depth: 40, accepts: ['bumper'], required: true }],
    },
  ],
  adjustable: [{ partId: 'challenge-arm', dof: 'rotate', min: -0.5, max: 0.5 }],
};

// Install the fixture after the shared command/catalogue graph has loaded.
// A partial importActual mock can leak real level bindings through a cycle.
const { getLevel, partBudget } = levels;
beforeEach(() => {
  vi.spyOn(levels, 'getLevel').mockImplementation((index) => (index === 7001 ? LEVEL : getLevel(index)));
  vi.spyOn(levels, 'partBudget').mockImplementation((index) => (index === 7001 ? LEVEL.budget : partBudget(index)));
});
afterEach(() => vi.restoreAllMocks());

const design = (): Blueprint => ({ parts: LEVEL.parts.map((part) => ({ ...part })), links: [] });
const put = (d: Blueprint, part: Part) => applyEdit(d, 7001, { t: 'put', part });

describe('W17 CH02 authoritative placement', () => {
  it('uses the fixture inventory in the authoritative command graph', () => {
    expect(remaining(design().parts, 7001, 'bumper')).toBe(1);
    expect(remaining(design().parts, 7001, 'beam')).toBe(2);
  });

  it('refuses walls, tunnel insides and closed zones with a code', () => {
    const d = design();
    expect(put(d, { id: 'solution-a', kind: 'beam', x: 400, y: 600, a: 0 })).toBe(false);
    expect(placementRejection(d)).toBe('terrain-wall');
    expect(put(d, { id: 'solution-a', kind: 'beam', x: 300, y: 300, a: 0 })).toBe(false);
    expect(placementRejection(d)).toBe('terrain-no-build');
    expect(put(d, { id: 'solution-a', kind: 'beam', x: 700, y: 300, a: 0 })).toBe(false);
    expect(placementRejection(d)).toBe('terrain-no-build');
    expect(d.parts).toHaveLength(2);
    expect(put(d, { id: 'solution-a', kind: 'beam', x: 300, y: 120, a: 0 })).toBe(true);
  });

  it('seats an accepted part in a niche and refuses other kinds there', () => {
    const d = design();
    expect(put(d, { id: 'solution-n', kind: 'beam', x: 300, y: 352, a: 0 })).toBe(false);
    expect(placementRejection(d)).toBe('terrain-socket-kind');
    expect(put(d, { id: 'solution-n', kind: 'bumper', x: 310, y: 345, a: 0.2 })).toBe(true);
    expect(d.parts.at(-1)).toMatchObject({ x: 300, y: 350, a: 0 });
    expect(editPlacementCode(d, 7001, { t: 'put', part: { id: 'x-1', kind: 'beam', x: 400, y: 600, a: 0 } })).toBe(
      'terrain-wall',
    );
  });

  it('lets an adjustable locked part turn only inside its range', () => {
    const d = design();
    const base = d.parts[1];
    expect(applyEdit(d, 7001, { t: 'edit', base, part: { ...base, a: 0.4 } })).toBe(true);
    const turned = d.parts[1];
    expect(applyEdit(d, 7001, { t: 'edit', base: turned, part: { ...turned, a: 0.9 } })).toBe(false);
    expect(placementRejection(d)).toBe('terrain-adjust-range');
    expect(applyEdit(d, 7001, { t: 'edit', base: turned, part: { ...turned, x: 640 } })).toBe(false);
  });

  it('asks for every part and the required niche before Run', () => {
    const d = design();
    expect(mechanicalRunIssue(d, 7001)).toBe('terrain-unused:3');
    expect(put(d, { id: 'solution-a', kind: 'beam', x: 300, y: 120, a: 0 })).toBe(true);
    expect(put(d, { id: 'solution-b', kind: 'beam', x: 300, y: 480, a: 0 })).toBe(true);
    expect(put(d, { id: 'solution-c', kind: 'bumper', x: 900, y: 120, a: 0 })).toBe(true);
    expect(mechanicalRunIssue(d, 7001)).toBe('terrain-socket-empty');
    const bumper = d.parts.at(-1)!;
    expect(applyEdit(d, 7001, { t: 'edit', base: bumper, part: { ...bumper, x: 300, y: 350 } })).toBe(true);
    expect(mechanicalRunIssue(d, 7001)).toBeUndefined();
  });
});

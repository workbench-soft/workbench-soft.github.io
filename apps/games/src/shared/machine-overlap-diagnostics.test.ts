import { describe, expect, it } from 'vitest';
import type { Blueprint, Kind, Part } from './machine.ts';
import { collisionOverlap } from './machine-collision-overlap.ts';
import { overlappingParts } from './machine-overlap-diagnostics.ts';

function part(id: string, kind: Kind, x: number, y: number, a = 0): Part {
  return { id, kind, x, y, a };
}

describe('W02 M02 pre-run collision diagnostics', () => {
  it('detects circle penetration without warning on touching surfaces', () => {
    const a = part('a', 'ball', 0, 0);
    expect(collisionOverlap(a, part('b', 'ball', 44, 0))).toBe(false);
    expect(collisionOverlap(a, part('b', 'ball', 40, 0))).toBe(true);
    expect(collisionOverlap(a, part('b', 'beam', 0, 30))).toBe(false);
    expect(collisionOverlap(a, part('b', 'beam', 0, 25))).toBe(true);
  });

  it('uses rotated collision boxes rather than axis-aligned bounds', () => {
    const beam = part('a', 'beam', 0, 0, Math.PI / 2);
    expect(collisionOverlap(beam, part('b', 'beam', 0, 60))).toBe(true);
    expect(collisionOverlap(beam, part('b', 'beam', 0, 100))).toBe(false);
    expect(collisionOverlap(beam, part('b', 'ball', 45, 0))).toBe(false);
    expect(collisionOverlap(beam, part('b', 'ball', 15, 0))).toBe(true);
  });

  it('exempts noncolliding nail pivots without allowing two solid parts to penetrate', () => {
    const plank = part('plank', 'plank', 400, 250);
    const nail = part('nail', 'nail', 340, 250);
    expect(overlappingParts({ parts: [plank, nail], links: [] })).toEqual([]);
    expect(overlappingParts({ parts: [plank, nail, part('beam', 'beam', 400, 250)], links: [] })).toEqual([
      'plank',
      'beam',
    ]);
  });

  it('exempts noncolliding sensors and valid linked rotor spacing only', () => {
    const design: Blueprint = {
      parts: [
        part('drive', 'gearDrive', 0, 0),
        part('gear', 'gearSmall', 52, 0),
        part('ball', 'ball', 300, 100),
        part('sensor', 'sensor', 300, 100),
      ],
      links: [],
    };
    expect(overlappingParts(design)).toEqual(['drive', 'gear']);
    design.links.push({ id: 'gear-link', from: 'drive', to: 'gear', length: 52, type: 'gear' });
    expect(overlappingParts(design)).toEqual([]);
    design.parts[1].x = 30;
    expect(overlappingParts(design)).toEqual(['drive', 'gear']);
    design.parts.push(part('second', 'ball', 310, 100));
    expect(overlappingParts(design)).toEqual(['drive', 'gear', 'ball', 'second']);
  });
});

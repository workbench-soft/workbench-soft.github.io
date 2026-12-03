import { World } from 'planck';
import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { createEntries } from './machine-physics-bodies.ts';
import { fieldTargets } from './machine-field-targets.ts';

describe('Kinetic spatial field candidates', () => {
  it('matches brute-force radius checks in original order as bodies move', () => {
    const world = new World({ gravity: { x: 0, y: 0 } });
    const design: Blueprint = {
      parts: Array.from({ length: 80 }, (_, i) => ({
        id: 'part-' + i,
        kind: i % 5 === 0 ? 'beam' : 'steel',
        x: (i % 10) * 120 - 400,
        y: Math.floor(i / 10) * 120 - 400,
        a: 0,
      })),
      links: [],
    };
    const entries = createEntries(world, bodies(design));
    const radii = [4, 5.5, 7];
    const query = fieldTargets(world, entries);
    for (let tick = 0; tick < 20; tick++) {
      for (const coordinate of [0, -5, 10]) {
        const origin = { x: coordinate, y: coordinate };
        const radius = radii[tick % radii.length]!;
        const within = ({ body }: (typeof entries)[number]) => {
          const p = body.getPosition();
          return body.isDynamic() && Math.hypot(p.x - origin.x, p.y - origin.y) < radius;
        };
        expect(query(origin, radius).filter(within)).toEqual(entries.filter(within));
      }
      const moving = entries[1]!.body;
      moving.setTransform({ x: tick - 10, y: 0 }, 0);
      world.step(1 / 60);
    }
  });
});

import type { Vec2Value, World } from 'planck';
import type { Entry } from './machine-physics-bodies.ts';

// The existing Planck broad phase already tracks moving fixtures. Preserve
// blueprint order and deduplicate fixtures before the exact field calculation.
export function fieldTargets(world: World, entries: Entry[]) {
  const targets = entries.filter(({ body }) => body.isDynamic());
  if (targets.length < 32) return (_origin: Vec2Value, _radius: number) => targets;

  const indices = new Map(targets.map(({ body }, index) => [body, index]));
  return (origin: Vec2Value, radius: number): Entry[] => {
    const found = new Set<number>();
    world.queryAABB(
      {
        lowerBound: { x: origin.x - radius, y: origin.y - radius },
        upperBound: { x: origin.x + radius, y: origin.y + radius },
      },
      (fixture) => {
        const index = indices.get(fixture.getBody());
        if (index !== undefined) found.add(index);
        return true;
      },
    );
    return [...found].toSorted((a, b) => a - b).map((index) => targets[index]!);
  };
}

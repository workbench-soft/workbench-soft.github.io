import { LIMIT, PARTS, WORLD, type Part } from '../shared/machine.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';

type Point = { x: number; y: number };
export type EndpointSnap = { x: number; y: number; target: string; point: Point; distance: number };

// Long parts (beams, ramps, rods, tracks) expose their two ends along the long axis.
export function partEndpoints(part: Pick<Part, 'kind' | 'x' | 'y' | 'a' | 'size'>): Point[] {
  const spec = PARTS[part.kind] && shapedSpec(part);
  if (!spec || spec.w < 2 * spec.h || !Number.isFinite(part.a)) return [];
  const dx = (Math.cos(part.a) * spec.w) / 2;
  const dy = (Math.sin(part.a) * spec.w) / 2;
  return [
    { x: part.x - dx, y: part.y - dy },
    { x: part.x + dx, y: part.y + dy },
  ];
}

export function endpointReach(scale: number) {
  const zoom = Number.isFinite(scale) && scale > 0 ? Math.max(0.15, Math.min(3, scale)) : 1;
  return Math.min(32, 12 / zoom);
}

// Move the whole part so one of its ends meets the nearest end of another part within reach.
export function snapEndpoint(part: Part, parts: readonly Part[], scale = 1): EndpointSnap | undefined {
  const ends = partEndpoints(part);
  if (!ends.length || !Number.isFinite(part.x) || !Number.isFinite(part.y)) return;
  const reach = endpointReach(scale);
  let best: EndpointSnap | undefined;
  for (const anchor of parts.slice(0, LIMIT)) {
    if (anchor.id === part.id) continue;
    for (const target of partEndpoints(anchor))
      for (const end of ends) {
        const dx = target.x - end.x;
        const dy = target.y - end.y;
        const distance = Math.hypot(dx, dy);
        const x = part.x + dx;
        const y = part.y + dy;
        if (distance > reach || Math.abs(x) > WORLD || Math.abs(y) > WORLD) continue;
        const better =
          !best ||
          distance < best.distance - 1e-9 ||
          (Math.abs(distance - best.distance) <= 1e-9 && anchor.id < best.target);
        if (better) best = { x, y, target: anchor.id, point: target, distance };
      }
  }
  return best;
}

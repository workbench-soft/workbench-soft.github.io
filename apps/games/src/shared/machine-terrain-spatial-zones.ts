import type { Part } from './machine.ts';
import type { Level } from './machine-level-types.ts';
import { quatFromAngle, SPATIAL_DEPTH, type Quat } from './machine-space.ts';
import type { Zone } from './machine-terrain-types.ts';
import { partBox } from './machine-terrain-spatial.ts';
import { turn, type V3 } from './machine-tunnel-frame.ts';
import { boxesOverlap, type OrientedBox } from './spatial/oriented-overlap.ts';

// A zone in a spatial mission is a box turned by `q` (or `a`), `size.d` deep or through the whole world.
const zoneTurn = (zone: Zone): Quat => zone.q ?? quatFromAngle(zone.a ?? 0);
const halves = (zone: Zone): V3 => [zone.size.w / 2, zone.size.h / 2, (zone.size.d ?? 2 * SPATIAL_DEPTH) / 2];

export function zoneBox(zone: Zone): OrientedBox {
  const [x, y, z, w] = zoneTurn(zone);
  const [hx, hy, hz] = halves(zone);
  return { center: { x: zone.x, y: zone.y, z: zone.z ?? 0 }, half: { x: hx, y: hy, z: hz }, q: { x, y, z, w } };
}

/** A world point in the zone's own axes. */
function local(zone: Zone, p: V3): V3 {
  const [x, y, z, w] = zoneTurn(zone);
  return turn([-x, -y, -z, w], [p[0] - zone.x, p[1] - zone.y, p[2] - (zone.z ?? 0)]);
}

export function pointInZone(zone: Zone, p: V3): boolean {
  const at = local(zone, p);
  return halves(zone).every((half, i) => Math.abs(at[i]) <= half);
}

/** True when a ball of radius `r` centred at `p` touches the zone. */
export function sphereTouchesZone(zone: Zone, p: V3, r: number): boolean {
  const at = local(zone, p);
  const gap = halves(zone).map((half, i) => Math.max(0, Math.abs(at[i]) - half));
  return Math.hypot(...gap) <= r;
}

/** True when the part's box comes closer than `gap` to the zone. */
export const spatialZoneHit = (zone: Zone, part: Part, gap: number) => boxesOverlap(partBox(part), zoneBox(zone), -gap);

/** True when every corner of the part's box lies in the zone. */
export function spatialZoneHolds(zone: Zone, part: Part): boolean {
  const box = partBox(part);
  const { x, y, z, w } = box.q;
  const corners = [-1, 1].flatMap((sx) => [-1, 1].flatMap((sy) => [-1, 1].map((sz) => [sx, sy, sz])));
  return corners.every(([sx, sy, sz]) => {
    const offset = turn([x, y, z, w], [sx * box.half.x, sy * box.half.y, sz * box.half.z]);
    return pointInZone(zone, [box.center.x + offset[0], box.center.y + offset[1], box.center.z + offset[2]]);
  });
}

export type SpatialZoneCode = 'terrain-no-build' | 'terrain-build-only' | 'terrain-socket-only';

/** The CH02 zone rules of a spatial mission: no-build boxes, then build-only boxes when the level asks. */
export function spatialZoneIssue(level: Level, zones: readonly Zone[], part: Part, gap: number) {
  if (zones.some((zone) => zone.kind === 'noBuild' && spatialZoneHit(zone, part, gap))) return 'terrain-no-build';
  if (!level.buildOnlyInZones) return undefined;
  const allowed = zones.filter((zone) => zone.kind === 'buildOnly');
  if (!allowed.length) return 'terrain-socket-only';
  const inside = allowed.some(
    (zone) => (!zone.accepts || zone.accepts.includes(part.kind)) && spatialZoneHolds(zone, part),
  );
  return inside ? undefined : 'terrain-build-only';
}
